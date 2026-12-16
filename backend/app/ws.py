"""WebSocket hub: /ws/telemetry broadcast fan (1.5s snapshots + history)."""
from __future__ import annotations

import asyncio
import json
import logging
import time
from dataclasses import dataclass, field

log = logging.getLogger("wp.ws")


@dataclass
class Client:
    ws: object
    queue: asyncio.Queue = field(default_factory=lambda: asyncio.Queue(maxsize=8))
    window: float = 900.0
    nodes: set = field(default_factory=set)
    alive: bool = True


class WSHub:
    def __init__(self) -> None:
        self._clients: dict[int, Client] = {}
        self._lock = asyncio.Lock()

    # ---- connection lifecycle -------------------------------------------
    async def join(self, ws, window: float, nodes: set) -> Client:
        await ws.accept()
        client = Client(ws=ws, window=window, nodes=nodes)
        async with self._lock:
            self._clients[id(ws)] = client
        log.info("ws client joined (%d total)", len(self._clients))
        return client

    async def leave(self, ws) -> None:
        async with self._lock:
            client = self._clients.pop(id(ws), None)
        if client is not None:
            client.alive = False
            try:
                client.queue.put_nowait(None)  # unblock the pump task
            except asyncio.QueueFull:
                pass
        log.info("ws client left (%d total)", len(self._clients))

    @property
    def client_count(self) -> int:
        return len(self._clients)

    # ---- pump -----------------------------------------------------------
    async def run(self, client: Client) -> None:
        """Send whatever the scheduler enqueued for this client, in order."""
        while client.alive:
            item = await client.queue.get()
            if item is None:
                break
            _kind, payload = item
            try:
                await client.ws.send_json(payload)
            except Exception:
                client.alive = False
                return

    async def broadcast(self, kind: str, payload_factory) -> None:
        """payload_factory(client) -> dict, built per client (node filters)."""
        async with self._lock:
            clients = list(self._clients.values())
        for client in clients:
            try:
                payload = payload_factory(client)
            except Exception as exc:  # pragma: no cover
                log.warning("payload build failed: %s", exc)
                continue
            if payload is None:
                continue
            if client.queue.full():
                # drop the oldest frame so late clients never see a burst backlog
                try:
                    client.queue.get_nowait()
                except asyncio.QueueEmpty:
                    pass
            client.queue.put_nowait((kind, payload))

    async def send_to(self, client: Client, kind: str, payload: dict) -> None:
        if client.alive:
            client.queue.put_nowait((kind, payload))


def envelope(kind: str, data: dict) -> dict:
    return {"type": kind, "ts": time.time(), "data": data}
