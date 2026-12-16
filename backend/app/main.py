"""Workstation Pulse — FastAPI app, scheduler, REST + WebSocket telemetry."""
from __future__ import annotations

import asyncio
import json
import logging
import secrets
import socket
import time
from contextlib import asynccontextmanager

import httpx

from fastapi import (
    Body,
    Depends,
    FastAPI,
    Header,
    HTTPException,
    Query,
    Request,
    Response,
    WebSocket,
    WebSocketDisconnect,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse, PlainTextResponse
from fastapi.staticfiles import StaticFiles

from . import agenthub, alerts, database as db
from .agent_host import agent_host
from . import discovery
from .config import (
    ADMIN_TOKEN,
    AGENT_PUSH_TTL,
    AGENT_SCHEME,
    AGENT_SOURCE,
    COLLECT_TIMEOUT,
    DISCOVERY_ENABLED,
    DISCOVERY_NODE_ID,
    DISCOVERY_PORT,
    DISCOVERY_SECRET,
    FRONTEND_DIST,
    IS_PUBLIC,
    BACKFILL_SECONDS,
    COARSE_STEP_SECONDS,
    AGENT_POLL_TIMEOUT,
    AGENT_POLL_CONNECT_TIMEOUT,
    AGENT_RETRY_SECONDS,
    AGENT_RETRY_MAX_SECONDS,
    AGENT_PROBE_SECONDS,
    SSH_PROBE_SECONDS,
    SSH_RETRY_SECONDS,
    SSH_RETRY_MAX_SECONDS,
    HISTORY_SECONDS,
    OFFLINE_CRIT_SECONDS,
    OFFLINE_WARN_SECONDS,
    THRESHOLDS,
    HOST,
    PORT,
    REQUIRE_NODE_TOKEN,
    TICK_SECONDS,
    TICK_DRIFT_SECONDS,
)
from .collectors import reachability, snmp as snmp_collector
from .collectors.incus import incus_action
from .collectors.services import service_logs
from .collectors.shell import (
    ENDPOINT_UNREACHABLE,
    NOT_CONFIGURED,
    NO_DATA_YET,
    TOOL_MISSING,
)
from .orchestrator import collect_node, snapshot_to_series
from .prometheus import PROMETHEUS_CONTENT_TYPE, render_prometheus
from .ringbuffer import TelemetryStore
from .ws import WSHub, envelope

log = logging.getLogger("wp")
logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

store = TelemetryStore()
hub = WSHub()
_scheduler_task: asyncio.Task | None = None
_node_locks: dict[str, asyncio.Lock] = {}
_runtime_status: dict[str, dict] = {}


# --------------------------------------------------------------------------- #
# Scheduler
# --------------------------------------------------------------------------- #
def _lock(node_id: str) -> asyncio.Lock:
    if node_id not in _node_locks:
        _node_locks[node_id] = asyncio.Lock()
    return _node_locks[node_id]


# Every mode _node_snapshot knows how to measure. Anything else must be reported
# as unconfigured, never silently collected locally.
KNOWN_MODES = ("local", "ssh", "agent_poll", "agent_push", "ping", "snmp")


def _agent_snapshot(node: dict, entry: dict) -> dict:
    payload = entry.get("payload") or {}
    meta = entry.get("agent_meta") or {}
    sections = payload.get("sections") or {}
    for name in list(sections):
        sections[name].setdefault("agent", meta.get("hostname"))
    return {
        "node_id": node.get("id"),
        "ts": float(payload.get("ts") or entry.get("received_at") or time.time()),
        "received_at": entry.get("received_at"),
        "duration_ms": payload.get("duration_ms"),
        "sections": sections,
        "collected_by": "host-agent",
        "agent": meta,
    }


def _stale_snapshot(node: dict, entry: dict) -> dict:
    snap = _agent_snapshot(node, entry)
    age = time.time() - float(entry.get("received_at") or 0)
    snap["sections"] = {
        name: {**payload, "status": "stale",
               "message": f"last agent push {age:.0f}s ago (>{AGENT_PUSH_TTL:.0f}s TTL)"}
        for name, payload in snap["sections"].items()
    }
    snap["stale"] = True
    return snap


# host:port -> (resume_at, error). Keyed by endpoint, not node id, because two
# nodes can legitimately point at the same agent surface.
# key -> (resume_at, last_error, window_seconds); window doubles per failure.
_poll_backoff: dict[str, tuple[float, str, float]] = {}


async def _tcp_open(host: str, port: int, timeout: float) -> bool:
    try:
        _, writer = await asyncio.wait_for(asyncio.open_connection(host, port), timeout=timeout)
    except (OSError, asyncio.TimeoutError):
        return False
    try:
        writer.close()
        await writer.wait_closed()
    except OSError:
        pass
    return True


# ssh-mode nodes execute the collectors' command lines through an `ssh` client,
# but system/thermals/gpus also read *this* machine directly (psutil, /proc,
# hwmon). When the remote host is down or auth fails, those local numbers were
# still returned with status "ok" and transport "ssh:user@host", i.e. the
# dashboard showed the collector's own hardware as the remote node's. The gate
# below preflights the ssh path and reports the node unreachable instead.
_ssh_backoff: dict[str, tuple[float, str, float]] = {}


def _ssh_target(node: dict) -> tuple[str, int]:
    return node.get("host") or "", int(node.get("ssh_port") or 22)


def _ssh_unreachable_snapshot(node: dict, started: float, message: str,
                              attempted: list[str]) -> dict:
    host, port = _ssh_target(node)
    return {
        "node_id": node.get("id"), "ts": time.time(),
        "duration_ms": round((time.time() - started) * 1000, 1),
        # `reason` separates a host we cannot reach from a tool this machine is
        # missing; both stay status "unavailable" for compatibility with
        # existing consumers, but the UI must not label them the same way.
        "sections": {name: {"status": "unavailable", "reason": ENDPOINT_UNREACHABLE,
                            "source": f"ssh:{host}:{port}", "message": message,
                            "data": {}, "attempted": attempted}
                     for name in ("system", "thermals", "gpus", "bmc", "incus", "services")},
    }


async def _ssh_gate(node: dict, started: float) -> dict | None:
    """Return a snapshot when the ssh path is unusable, else None to collect.

    Two cheap checks stand in for ~19 failing ssh invocations: a TCP probe (the
    host is down) and one `uname -n` round trip (port open but auth/hostkey
    broken). Both are bounded, and failures back off with a doubling window, so
    a dead ssh node cannot stretch the refresh the way an unpreflighted series
    of command timeouts does.
    """
    host, port = _ssh_target(node)
    if not host:
        return None
    key = f"{host}:{port}"
    entry = _ssh_backoff.get(key)
    prev_window = entry[2] if entry else 0.0
    if entry and entry[0] > time.time():
        resume_at, last_error, window = entry
        return _ssh_unreachable_snapshot(
            node, started,
            f"ssh endpoint unreachable ({last_error}); "
            f"next attempt in ~{int(resume_at - time.time()) + 1}s",
            [f"tcp:{host}:{port} (paused)"],
        )

    probe_error: str | None = None
    if not await _tcp_open(host, port, SSH_PROBE_SECONDS):
        probe_error = f"tcp:{host}:{port} refused/timed out"
    else:
        from .collectors.transport import exec_on
        rc, _out, err = await exec_on(node, ["uname", "-n"], timeout=SSH_PROBE_SECONDS * 6)
        if rc != 0:
            probe_error = (err or f"uname failed (rc {rc})").strip()[:120]

    if probe_error:
        window = min(max(SSH_RETRY_SECONDS, prev_window * 2), SSH_RETRY_MAX_SECONDS)
        _ssh_backoff[key] = (time.time() + window, probe_error, window)
        return _ssh_unreachable_snapshot(
            node, started, f"ssh endpoint unreachable ({probe_error})",
            [f"tcp:{host}:{port}", f"ssh {host} uname -n"],
        )
    _ssh_backoff.pop(key, None)
    return None


def _poll_unavailable(node: dict, url: str, message: str, attempted: list[str],
                      started: float) -> dict:
    return {
        "node_id": node.get("id"), "ts": time.time(),
        "duration_ms": round((time.time() - started) * 1000, 1), "poll_failed": True,
        "collected_by": f"agent-poll:{url}",
        "sections": {name: {"status": "unavailable", "reason": ENDPOINT_UNREACHABLE,
                            "source": url, "message": message,
                            "data": {}, "attempted": attempted}
                     for name in ("system", "thermals", "gpus", "bmc", "incus", "services")},
    }


async def _poll_agent(node: dict) -> dict:
    """Pull the snapshot an agent serves on its own port (no outbound push needed).

    The agent's HTTP surface has no auth of its own, so when token enforcement is
    on, a node without a token is not polled at all: otherwise any host that can
    guess a node id could inject telemetry into that node's dashboard cards. The
    token travels as a bearer header — never a query param — so it stays out of
    access logs. This applies whether the agent is reached over loopback (the
    usual single-host case) or across the network through the TLS proxy.
    """
    poll_started = time.time()
    host = node.get("host") or ""
    port = int(node.get("agent_port") or 8091)
    url = f"{AGENT_SCHEME}://{host}:{port}/telemetry.json"
    if node.get("id") == _self_node_id(host):
        url = f"{AGENT_SCHEME}://127.0.0.1:{port}/telemetry.json"
    token = node.get("agent_token") or ""
    key = f"{host}:{port}"
    entry = _poll_backoff.get(key)
    # Carried through a full attempt so consecutive failures keep doubling: a
    # host that accepts the socket and then never replies passes the TCP probe,
    # pays the whole read timeout, and would otherwise restart at the base
    # window forever (2.9s of every 20s, in parallel with the rest of the tick).
    prev_window = entry[2] if entry else 0.0
    if entry:
        resume_at, last_error, window = entry
        now = time.time()
        if resume_at > now:
            # Inside the penalty window: pay nothing, not even a probe. A probe
            # on every tick costs AGENT_PROBE_SECONDS forever, which for an
            # unroutable host is the same jitter the window exists to remove.
            return _poll_unavailable(
                node, url,
                f"host-agent unreachable ({last_error}); next poll in ~{int(resume_at - now) + 1}s",
                [f"tcp:{host}:{port} (paused)"], poll_started,
            )
        # Window expired: one cheap probe decides whether a full poll is worth
        # the tick budget. Without it every expiry re-paid a connect timeout.
        if not await _tcp_open(host, port, AGENT_PROBE_SECONDS):
            grown = min(window * 2, AGENT_RETRY_MAX_SECONDS)
            _poll_backoff[key] = (time.time() + grown, last_error, grown)
            return _poll_unavailable(
                node, url,
                f"host-agent unreachable ({last_error}); next poll in ~{int(grown)}s",
                [f"tcp:{host}:{port} (probe)"], poll_started,
            )
        _poll_backoff.pop(key, None)   # listening again: poll for real
    if REQUIRE_NODE_TOKEN and not token:
        return {
            "node_id": node.get("id"), "ts": time.time(),
            "duration_ms": round((time.time() - poll_started) * 1000, 1), "poll_failed": True,
            "collected_by": f"agent-poll:{url}",
            "sections": {name: {"status": "unauthorized", "source": url,
                                "data": {}, "attempted": [],
                                "message": "no agent token for this node — set one in "
                                           "+ Add Node / BMC (Rotate token) and pass it to "
                                           "host-agent with --token / WP_NODE_TOKEN"}
                         for name in ("system", "thermals", "gpus", "bmc", "incus", "services")},
        }
    try:
        timeout = httpx.Timeout(AGENT_POLL_TIMEOUT, connect=AGENT_POLL_CONNECT_TIMEOUT)
        async with httpx.AsyncClient(timeout=timeout) as client:
            resp = await client.get(url, headers={"X-Node-Token": token})
            resp.raise_for_status()
            payload = resp.json()
    except (httpx.TimeoutException, httpx.ConnectError) as exc:
        # Not answering is an availability problem, not a bug: back off and say so.
        message = f"{exc.__class__.__name__}: {exc}"
        window = min(max(AGENT_RETRY_SECONDS, prev_window * 2), AGENT_RETRY_MAX_SECONDS)
        _poll_backoff[key] = (time.time() + window, message[:120], window)
        return _poll_unavailable(node, url, message, [f"GET {url}"], poll_started)
    except httpx.HTTPStatusError as exc:
        # 401/403 means something *is* listening: no point backing off, but the
        # card must show the rejection rather than a generic timeout.
        _poll_backoff.pop(key, None)
        return {
            "node_id": node.get("id"), "ts": time.time(),
            "duration_ms": round((time.time() - poll_started) * 1000, 1), "poll_failed": True,
            "collected_by": f"agent-poll:{url}",
            "sections": {name: {"status": "unauthorized", "source": url,
                                "message": f"agent refused the poll: HTTP {exc.response.status_code} "
                                           "(check the node token)",
                                "data": {}, "attempted": [f"GET {url}"]}
                         for name in ("system", "thermals", "gpus", "bmc", "incus", "services")},
        }
    except Exception as exc:
        _poll_backoff.pop(key, None)
        return {
            "node_id": node.get("id"), "ts": time.time(),
            "duration_ms": round((time.time() - poll_started) * 1000, 1), "poll_failed": True,
            "collected_by": f"agent-poll:{url}",
            "sections": {name: {"status": "error", "source": url,
                                "message": f"{exc.__class__.__name__}: {exc}",
                                "data": {}, "attempted": [f"GET {url}"]}
                         for name in ("system", "thermals", "gpus", "bmc", "incus", "services")},
        }
    _poll_backoff.pop(key, None)
    agenthub.accept(node["id"], payload, payload.get("agent") or {}, True)
    return _agent_snapshot(node, agenthub.latest(node["id"]))


def _self_node_id(host: str) -> str:
    return {"localhost": "local", "127.0.0.1": "local"}.get(host, "")


# Measured, not advertised: how long the last tick actually took. With several
# unreachable sub-nodes a tick can be bounded by the slowest fetch, so health
# reports both the target cadence and the real one.
#
# `overrun_ticks` counts ticks that missed their deadline: the start-to-start
# interval — collection, broadcast and scheduler drift together, which is what
# a WS client actually experiences — exceeded TICK_SECONDS plus the allowed
# drift. It used to count only ticks whose collection alone took over 2x the
# interval, which reported zero while the scheduler was visibly stalling. That
# narrower count is still available as `slow_ticks`.
_tick_stats = {"duration_seconds": 0.0, "completed_at": 0.0, "overrun_ticks": 0,
             "broadcast_seconds": 0.0,
             "slow_ticks": 0, "last_tick_started_at": 0.0,
             "deadline_slack_seconds": TICK_DRIFT_SECONDS,
             "deadline_missed_last": False,
             "deadline_overrun_seconds": 0.0,
             "deadline_interval_seconds": 0.0}


async def _node_snapshot(node: dict, now: float) -> dict | None:
    """Collect one node. Returns None when the node is skipped (locked/s disabled).

    Split out of tick() so the network-bound agent_poll fetches can run
    concurrently: sequentially, *every* unreachable sub-node added its full httpx
    timeout to every refresh, so two hanging hosts turned a 1.5s tick into 9s
    while /api/health still advertised 1.5s.
    """
    node_id = node["id"]
    if not node.get("enabled", 1):
        store.forget(node_id)
        return None

    started = time.time()
    try:
        # ping/snmp nodes have no agent to poll and no local hardware to read:
        # the collector only knows what a probe or a MIB read measured, and the
        # tier modules say so (reachability + explicit `not_configured` gaps)
        # rather than letting this machine's psutil data stand in for the host.
        mode = (node.get("mode") or "local").lower()
        if mode == "ping":
            snapshot = await reachability.collect_ping_snapshot(node, now)
        elif mode == "snmp":
            snapshot = await snmp_collector.collect_snmp_snapshot(node, now)
        elif mode == "agent_poll":
            snapshot = await _poll_agent(node)
            if snapshot.pop("poll_failed", False):
                # poll failed: an agent push (if fresh) is just as good
                if agenthub.is_fresh(node_id):
                    snapshot = _agent_snapshot(node, agenthub.latest(node_id))
                elif agenthub.latest(node_id):
                    snapshot = _stale_snapshot(node, agenthub.latest(node_id))
        elif mode == "agent_push":
            entry = agenthub.latest(node_id)
            if entry and agenthub.is_fresh(node_id):
                snapshot = _agent_snapshot(node, entry)
            elif entry:
                snapshot = _stale_snapshot(node, entry)
            else:
                snapshot = {
                    "node_id": node_id,
                    "ts": now,
                    "duration_ms": 0,
                    "sections": {
                        name: {
                            "status": "unavailable",
                            "reason": NO_DATA_YET,
                            "source": "host-agent",
                            "message": "no agent push received yet — run host-agent.py on this host",
                            "data": {},
                            "attempted": ["POST /api/agent/push"],
                        }
                        for name in ("system", "thermals", "gpus", "bmc", "incus", "services")
                    },
                }
        elif mode not in ("local", "ssh"):
            # A typo like "agent-poll" would otherwise fall through to the local
            # collectors and publish *this machine's* hardware under a remote
            # node's name — the same misattribution the ssh gate exists to stop.
            return {
                "node_id": node_id, "ts": now,
                "duration_ms": round((time.time() - started) * 1000, 1),
                "sections": {name: {"status": "error", "source": "scheduler", "reason": NOT_CONFIGURED,
                                    "message": f"unknown collection mode {mode!r} — use one of "
                                               f"{', '.join(sorted(KNOWN_MODES))}; nothing was measured",
                                    "data": {}, "attempted": []}
                             for name in ("system", "thermals", "gpus", "bmc", "incus", "services")},
            }
        else:
            if mode == "ssh":
                gated = await _ssh_gate(node, started)
                if gated is not None:
                    return gated
            lock = _lock(node_id)
            if lock.locked():
                return None  # previous collection for this node is still running
            async with lock:
                pinned = await db.list_pinned(node_id)
                snapshot = await asyncio.wait_for(collect_node(node, pinned),
                                                  timeout=COLLECT_TIMEOUT)
    except asyncio.TimeoutError:
        snapshot = {
            "node_id": node_id, "ts": now, "duration_ms": (time.time() - started) * 1000,
            "sections": {name: {"status": "error", "source": "scheduler",
                                "message": "collection timed out", "data": {}, "attempted": []}
                         for name in ("system", "thermals", "gpus", "bmc", "incus", "services")},
        }
    except Exception as exc:
        log.exception("collection failed for %s", node_id)
        snapshot = {
            "node_id": node_id, "ts": now, "duration_ms": (time.time() - started) * 1000,
            "sections": {"error": {"status": "error", "source": "scheduler",
                                   "message": str(exc), "data": {}, "attempted": []}},
        }

    return snapshot


async def tick() -> None:
    tick_started = time.time()
    nodes = await db.list_nodes(redact=False)
    now = time.time()
    # self-heal: drop telemetry for nodes that are no longer registered
    live = {n["id"] for n in nodes}
    for gone in [nid for nid in store.nodes() if nid not in live]:
        store.forget(gone)
        agenthub.drop(gone)
        _runtime_status.pop(gone, None)

    # agent_poll and ssh nodes reach out over the network, so fan them out:
    # sequentially, *every* unreachable host added its full timeout to every
    # refresh (measured 2.55s polled max + 0.74 + 0.57 + 0.50s sequential = a
    # 5.0s tick). Only in-process `local` nodes stay sequential, so several
    # local nodes cannot multiply subprocess load on this machine at once.
    polled = [n for n in nodes if (n.get("mode") or "local") != "local"]
    rest = [n for n in nodes if (n.get("mode") or "local") == "local"]

    async def _sequential() -> list[tuple[dict, dict | None]]:
        return [(node, await _node_snapshot(node, now)) for node in rest]

    async def _fanned() -> list[tuple[dict, dict | None]]:
        gathered = await asyncio.gather(
            *(_node_snapshot(n, now) for n in polled), return_exceptions=True)
        out: list[tuple[dict, dict | None]] = []
        for node, snap in zip(polled, gathered):
            if isinstance(snap, Exception):
                log.exception("poll failed for %s", node["id"], exc_info=snap)
                snap = {"node_id": node["id"], "ts": time.time(), "duration_ms": 0,
                        "sections": {"error": {"status": "error", "source": "scheduler",
                                               "message": str(snap), "data": {}, "attempted": []}}}
            out.append((node, snap))
        return out

    # The two groups also overlap each other: awaiting the network fan-out first
    # and only then the local nodes made the tick the *sum* of both (measured
    # 2.55s black-hole agent + 0.74s BMC node + 0.57s local = 4.5s gaps).
    results: list[tuple[dict, dict | None]] = []
    for group in await asyncio.gather(*([_fanned(), _sequential()]
                                        if polled and rest else
                                        [_fanned()] if polled else [_sequential()])):
        results.extend(group)

    for node, snapshot in results:
        if snapshot is None:
            continue
        node_id = node["id"]
        snapshot["alerts"] = alerts.evaluate(snapshot)
        store.set_snapshot(node_id, snapshot)
        series = store.series(node_id)
        for ts, key, value in snapshot_to_series(snapshot):
            series.push(key, ts, value)

        _runtime_status[node_id] = {
            "collected_at": snapshot.get("ts"),
            "duration_ms": snapshot.get("duration_ms"),
            "mode": node.get("mode"),
            "sections": {name: payload.get("status") for name, payload in (snapshot.get("sections") or {}).items()},
            "agent_age": agenthub.age(node_id),
            "samples": len(series.points),
        }

    enabled_count = sum(1 for n in nodes if n.get("enabled", 1))
    collect_seconds = time.time() - tick_started
    _tick_stats["duration_seconds"] = collect_seconds
    _tick_stats["completed_at"] = time.time()
    # Cadence accounting. The interval that matters is start-to-start: it covers
    # collection, broadcast and any scheduler drift, which is exactly the gap a
    # WS client sees. The first tick has no predecessor, so it is not judged.
    previous_start = _tick_stats["last_tick_started_at"]
    interval = (tick_started - previous_start) if previous_start else None
    _tick_stats["last_tick_started_at"] = tick_started
    slack = _tick_stats["deadline_slack_seconds"]
    missed_last = bool(interval is not None and interval > TICK_SECONDS + slack)
    _tick_stats["deadline_missed_last"] = missed_last
    _tick_stats["deadline_interval_seconds"] = round(interval, 3) if interval else 0.0
    _tick_stats["deadline_overrun_seconds"] = (
        round(max(0.0, interval - TICK_SECONDS), 3) if interval is not None else 0.0)
    if missed_last:
        _tick_stats["overrun_ticks"] += 1
    if collect_seconds > 2 * TICK_SECONDS:
        _tick_stats["slow_ticks"] += 1
        log.warning("tick took %.2fs (target %.1fs) across %d enabled nodes",
                    collect_seconds, TICK_SECONDS, enabled_count)
    elif missed_last:
        log.warning("tick deadline missed: %.2fs since previous tick start "
                    "(target %.1fs, allowed drift %.1fs) across %d enabled nodes",
                    interval, TICK_SECONDS, slack, enabled_count)
    # The broadcast is part of the refresh interval a client actually experiences,
    # so it is timed too: a slow serialisation shows up as a WS gap the collector
    # numbers cannot explain.
    broadcast_started = time.time()
    await hub.broadcast("tick", lambda c: envelope("tick", _tick_payload(c, nodes)))
    _tick_stats["broadcast_seconds"] = time.time() - broadcast_started
    if collect_seconds + _tick_stats["broadcast_seconds"] > 2 * TICK_SECONDS:
        log.warning("refresh cycle took %.2fs (collect %.2fs, broadcast %.2fs) across %d nodes",
                    collect_seconds + _tick_stats["broadcast_seconds"], collect_seconds,
                    _tick_stats["broadcast_seconds"], enabled_count)


def _tick_payload(client, nodes: list[dict]) -> dict:
    """Frame for one WS client. `nodes` are registry rows, so coverage below
    counts enabled-vs-reporting rather than configured-vs-known."""
    now = time.time()
    if not client.nodes:
        snapshots = store.all_snapshots()
    else:
        snapshots = {nid: snap for nid, snap in store.all_snapshots().items() if nid in client.nodes}
    series_latest = {nid: store.series(nid).latest() for nid in snapshots}
    health = {}
    for nid, snap in snapshots.items():
        age = now - (snap or {}).get("ts", 0)
        fired = list((snap or {}).get("alerts") or [])
        for extra in (alerts.no_data_alert(snap),
                      alerts.node_offline_alert(snap, age, OFFLINE_WARN_SECONDS,
                                                OFFLINE_CRIT_SECONDS)):
            if extra:
                fired.insert(0, extra)
        health[nid] = {
            "severity": alerts.worst_severity(fired),
            "alerts": fired,
            "age_seconds": round(age, 1),
        }
    enabled_ids = {n["id"] for n in nodes if n.get("enabled", 1)}
    live_nodes = [nid for nid, snap in snapshots.items()
                  if nid in enabled_ids and _node_is_live(snap, now)]
    return {
        "snapshots": snapshots,
        "series": series_latest,
        "health": health,
        "thresholds": THRESHOLDS,
        "nodes": len(nodes),
        # Coverage the dashboard strip prints, computed per client and scoped to
        # enabled rows: a paused node and a node nobody has ever heard from are
        # not coverage gaps, and three enabled-but-silent nodes are not
        # "3 collecting".
        "coverage": {
            "enabled": len(enabled_ids & set(snapshots)),
            "collected": len(snapshots),
            "live": len(live_nodes),
            "live_nodes": live_nodes,
            "silent_nodes": sorted(enabled_ids & set(snapshots) - set(live_nodes)),
        },
        "clients": hub.client_count,
        "tick_seconds": TICK_SECONDS,
        "history_seconds": HISTORY_SECONDS,
        "backfill_seconds": BACKFILL_SECONDS,
        "coarse_seconds": COARSE_STEP_SECONDS,
    }


async def scheduler_loop() -> None:
    log.info("telemetry scheduler started (tick=%.1fs, history=%ds)", TICK_SECONDS, HISTORY_SECONDS)
    while True:
        loop_started = time.time()
        try:
            await tick()
        except Exception:
            log.exception("scheduler tick failed")
        elapsed = time.time() - loop_started
        await asyncio.sleep(max(0.05, TICK_SECONDS - elapsed))


# --------------------------------------------------------------------------- #
# App
# --------------------------------------------------------------------------- #
@asynccontextmanager
async def lifespan(app: FastAPI):
    global _scheduler_task
    db.init_db()
    _scheduler_task = asyncio.create_task(scheduler_loop())
    # Zero-config discovery: advertise this collector over mDNS + the UDP beacon
    # so host agents and the host bridge find it with no static address. Both are
    # best-effort: a host with no multicast support simply falls through to the
    # other layers (Incus bridge / DNS SRV) or to an operator-typed origin.
    _discovery_mdns = None
    _discovery_beacon = None
    if DISCOVERY_ENABLED:
        origin = f"http://{HOST}:{DISCOVERY_PORT}"
        node_id = DISCOVERY_NODE_ID or socket.gethostname()
        _discovery_mdns = discovery.MdnsResponder(
            port=DISCOVERY_PORT, instance=f"workstation-pulse.{node_id}")
        _discovery_mdns.start()
        if DISCOVERY_SECRET:
            _discovery_beacon = discovery.BeaconResponder(
                secret=DISCOVERY_SECRET, origin=origin, node_id=node_id,
                on_enroll=_on_beacon_enroll)
            _discovery_beacon.start()
    yield
    _scheduler_task.cancel()
    try:
        await _scheduler_task
    except (asyncio.CancelledError, Exception):
        pass
    if _discovery_mdns:
        _discovery_mdns.stop()
    if _discovery_beacon:
        _discovery_beacon.stop()


def _on_beacon_enroll(info: dict) -> None:
    """A peer proved it holds the discovery secret over the beacon: enroll it.

    The node is registered in agent_push mode and a fresh token is minted; the
    peer receives the token in the beacon enroll-ack and starts pushing with it.
    """
    node_id = info.get("node_id") or f"enrolled-{info.get('addr', 'peer')}"
    result = agenthub.enroll(node_id, origin=info.get("origin", ""), via="beacon")
    log.info("discovery: enrolled node %s via beacon", node_id)
    # Persist the node so the scheduler adopts it and the UI shows it.
    try:
        asyncio.get_event_loop().create_task(
            db.upsert_node({"id": node_id, "name": node_id, "mode": "agent_push",
                            "host": info.get("origin", ""), "agent_token": result["token"]}))
    except RuntimeError:
        pass


app = FastAPI(
    title="Workstation Pulse",
    description="Real-time workstation & infrastructure observability",
    version="1.0.0",
    lifespan=lifespan,
)
# The dashboard is a browser client that may be served from a different origin
# (Agent Canvas over https, a Vite dev server, or another host on the LAN), while
# the collector listens on loopback/LAN. allow_origins=["*"] alone is not enough:
# Chrome's Private Network Access also requires the preflight to answer
# Access-Control-Allow-Private-Network: true before a secure page may reach a
# loopback/LAN service, so it is enabled explicitly here. The collector is
# unauthenticated by default — keep it on a trusted network or behind a proxy.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_private_network=True,
)


@app.get("/metrics", response_class=PlainTextResponse)
async def prometheus_metrics():
    """Fleet telemetry in Prometheus text exposition format.

    A site that already runs Prometheus can scrape the collector and keep its
    own alerting and graphing stack, so Workstation Pulse reads as redundant
    rather than mandatory. These samples come from the same snapshots the
    dashboard renders, so the two views cannot disagree.
    """
    # Serve whatever the scheduler already collected. Scraping must not trigger
    # a fresh round of hardware commands: Prometheus polls on its own cadence,
    # potentially faster than TICK_SECONDS, and a scrape that ran the collectors
    # would double the load on the machine being watched.
    snapshots = {nid: snap for nid, snap in store.all_snapshots().items() if snap}
    # A plain str return would make FastAPI re-serialize the response class's
    # default media type ("text/plain; charset=utf-8") and drop the version
    # parameter, which is what tells a scraper which exposition format to parse.
    return Response(render_prometheus(snapshots), media_type=PROMETHEUS_CONTENT_TYPE)


def _section_statuses(snapshot: dict | None) -> set[str]:
    """Statuses reported by every section of one snapshot."""
    sections = (snapshot or {}).get("sections") or {}
    return {str(payload.get("status") or "").lower() for payload in sections.values()
            if isinstance(payload, dict)}


# A snapshot is "live" when at least one section returned usable data and it was
# taken inside the tick budget. Both halves matter: an unreachable host still
# produces a fresh snapshot whose every section is `unavailable`, and `stale`
# means the last agent push aged out. Counting either as collecting is what made
# "3 nodes · 3 collecting" appear on a fleet where one node reported anything.
LIVE_SECTION_STATUSES = ("ok", "stale")


def _node_is_live(snapshot: dict | None, now: float) -> bool:
    if not snapshot:
        return False
    if now - float(snapshot.get("ts") or 0.0) > 2 * TICK_SECONDS:
        return False
    statuses = _section_statuses(snapshot)
    usable = set(LIVE_SECTION_STATUSES)
    return bool(statuses & usable)


def _fleet_coverage(nodes: list[dict], now: float) -> dict:
    """enabled vs actually-reporting node counts, by id."""
    enabled = [n for n in nodes if n.get("enabled", 1)]
    live = [n["id"] for n in enabled if _node_is_live(store.snapshot(n["id"]), now)]
    return {
        "configured": len(nodes),
        "enabled": len(enabled),
        "live": len(live),
        "live_nodes": live,
        "silent_nodes": [n["id"] for n in enabled if n["id"] not in live],
    }


@app.get("/api/health")
async def health():
    nodes = await db.list_nodes()
    now = time.time()
    coverage = _fleet_coverage(nodes, now)
    return {
        "status": "ok",
        "time": now,
        "tick_seconds": TICK_SECONDS,
        "tick_duration_seconds": round(_tick_stats["duration_seconds"], 2),
        # Deprecated spelling kept for existing scrapers/dashboards: it now
        # means "ticks that missed their deadline", which is what people have
        # always read it as. See _tick_stats for the old 2x-duration meaning,
        # still available as tick_slow_ticks.
        "tick_overruns": _tick_stats["overrun_ticks"],
        "tick_slow_ticks": _tick_stats["slow_ticks"],
        "tick_interval_seconds": round(_tick_stats["deadline_interval_seconds"], 3),
        "tick_deadline_slack_seconds": _tick_stats["deadline_slack_seconds"],
        "tick_deadline_missed_last": _tick_stats["deadline_missed_last"],
        "tick_deadline_overrun_seconds": _tick_stats["deadline_overrun_seconds"],
        "broadcast_seconds": round(_tick_stats["broadcast_seconds"], 3),
        "history_seconds": HISTORY_SECONDS,
        "clients": hub.client_count,
        "nodes": [n["id"] for n in nodes],
        # `collected` lists ids that have *ever* been collected into the
        # in-memory store since start (including one that is now down) — it is
        # not a liveness list. `collected_live` is the honest one; `coverage`
        # carries the counts so a consumer need not diff lists.
        "collected": store.nodes(),
        "collected_live": coverage["live_nodes"],
        "coverage": coverage,
        "agent_pushes": agenthub.known(),
        "discovery": {
            "enabled": DISCOVERY_ENABLED,
            "secret_set": bool(DISCOVERY_SECRET),
            "port": DISCOVERY_PORT,
            "enrolled": len(agenthub.enrolled()),
        },
        "auth": {
            "bind": HOST,
            "require_node_token": REQUIRE_NODE_TOKEN,
            # agent-mode nodes with no token are refused; list them so an operator
            # can see exactly what still needs a token after enabling enforcement
            "nodes_missing_token": [
                n["id"] for n in nodes
                if n.get("mode") in ("agent_push", "agent_poll")
                and n.get("enabled", 1) and not n.get("has_agent_token")
            ],
        },
    }


@app.get("/api/status")
async def status():
    return JSONResponse(
        {
            "runtime": _runtime_status,
            "scheduler": {
                "tick_seconds": TICK_SECONDS,
                "history_seconds": HISTORY_SECONDS,
                "clients": hub.client_count,
                "agent_pushes": agenthub.known(),
            },
        }
    )


def require_admin(x_admin_token: str | None = Header(None)) -> None:
    """Guard mutating config endpoints whenever the collector is not loopback-only.

    On loopback the OS already limits who can reach us, which is the model the
    rest of the deployment assumes. Bind a LAN interface and that assumption
    dies: every host on the network could mint agent tokens, inject telemetry,
    or read the BMC credentials stored in the node registry. So a public bind
    without WP_ADMIN_TOKEN set is refused outright rather than left open.
    """
    if not IS_PUBLIC and not ADMIN_TOKEN:
        return
    if not ADMIN_TOKEN:
        raise HTTPException(
            503,
            "collector is bound to a network interface (WP_HOST=%s) but WP_ADMIN_TOKEN is "
            "not set; refusing to change configuration. Set WP_ADMIN_TOKEN, or bind "
            "127.0.0.1 and front it with the TLS reverse proxy." % HOST,
        )
    if not secrets.compare_digest(x_admin_token or "", ADMIN_TOKEN):
        raise HTTPException(403, "invalid X-Admin-Token")



# ---- node registry --------------------------------------------------------- #
@app.get("/api/nodes")
async def api_nodes():
    nodes = await db.list_nodes()
    now = time.time()
    for node in nodes:
        snap = store.snapshot(node["id"])
        fired = list((snap or {}).get("alerts") or [])
        sections = (snap or {}).get("sections") or {}
        node["telemetry"] = {
            "last_ts": (snap or {}).get("ts"),
            "sections": {name: payload.get("status") for name, payload in sections.items()},
            # why each `unavailable` section is unavailable, so the fleet tile
            # never prints "TOOL MISSING" for a host that is simply down
            "reasons": {name: payload.get("reason") for name, payload in sections.items()
                        if isinstance(payload, dict) and payload.get("reason")},
            "live": _node_is_live(snap, now),
            "history_keys": len(store.series(node["id"]).points),
            "severity": alerts.worst_severity(fired),
            "alerts": fired,
        }
    return {"nodes": nodes}


@app.post("/api/nodes", dependencies=[Depends(require_admin)])
async def api_create_node(payload: dict = Body(...)):
    if not (payload.get("name") or payload.get("id") or payload.get("host")):
        raise HTTPException(422, "a node needs a name, id or host")
    node = await db.upsert_node(payload)
    return {"ok": True, "node": await _public_node(node)}


@app.put("/api/nodes/{node_id}", dependencies=[Depends(require_admin)])
async def api_update_node(node_id: str, payload: dict = Body(...)):
    payload["id"] = node_id
    node = await db.get_node(node_id)
    if not node:
        raise HTTPException(404, f"unknown node {node_id}")
    updated = await db.upsert_node(payload)
    return {"ok": True, "node": await _public_node(updated)}


@app.delete("/api/nodes/{node_id}", dependencies=[Depends(require_admin)])
async def api_delete_node(node_id: str):
    node = await db.get_node(node_id)
    if not node:
        raise HTTPException(404, f"unknown node {node_id}")
    if node.get("is_default"):
        raise HTTPException(409, "the default node cannot be deleted; add another node first")
    await db.delete_node(node_id)
    store.forget(node_id)
    agenthub.drop(node_id)
    _runtime_status.pop(node_id, None)
    reachability.drop(node)
    snmp_collector.drop(node)
    return {"ok": True}


@app.post("/api/nodes/{node_id}/token", dependencies=[Depends(require_admin)])
async def api_rotate_token(node_id: str):
    node = await db.get_node(node_id)
    if not node:
        raise HTTPException(404, f"unknown node {node_id}")
    token = agenthub.new_token()
    await db.upsert_node({"id": node_id, "agent_token": token})
    return {"ok": True, "node_id": node_id, "token": token}


async def _public_node(node: dict) -> dict:
    # Redacting from db.SECRET_FIELDS rather than a second literal list: storage
    # and the API must agree on which fields are secrets, or a new credential
    # column is silently handed back in plaintext by one of the two paths
    # (tests.test_snmp_mode.SecretHandling asserts this).
    for secret in db.SECRET_FIELDS:
        node[secret + "_set"] = bool(node.get(secret))
        node[secret] = "***" if node.get(secret) else ""
    return node


# ---- telemetry views ------------------------------------------------------- #
@app.get("/api/nodes/{node_id}/snapshot")
async def api_snapshot(node_id: str):
    snap = store.snapshot(node_id)
    if not snap:
        raise HTTPException(404, f"no telemetry collected for {node_id}")
    return snap


@app.get("/api/nodes/{node_id}/history")
async def api_history(node_id: str, window: float = Query(900, ge=5, le=BACKFILL_SECONDS),
                      max_points: int = Query(240, ge=10, le=1200)):
    series = store.series(node_id)
    now = time.time()
    return {
        "node_id": node_id,
        "window": window,
        "resolution": series.resolution(window),
        "points": series.history(window, now, max_points),
        "summary": series.summary(window),
    }


@app.get("/api/nodes/{node_id}/services")
async def api_services(node_id: str):
    snap = store.snapshot(node_id) or {}
    section = (snap.get("sections") or {}).get("services") or {}
    return {
        "node_id": node_id,
        "status": section.get("status", "unavailable"),
        "message": section.get("message", ""),
        "services": (section.get("data") or {}).get("services", []),
        "summary": (section.get("data") or {}).get("summary", {}),
        "pinned": await db.list_pinned(node_id),
    }


@app.post("/api/nodes/{node_id}/services/pin", dependencies=[Depends(require_admin)])
async def api_pin(node_id: str, payload: dict = Body(...)):
    unit = (payload.get("unit") or "").strip()
    if not unit:
        raise HTTPException(422, "unit required")
    return {"ok": True, "pinned": await db.toggle_pinned(node_id, unit)}


@app.post("/api/nodes/{node_id}/services/pinned")
async def api_set_pinned(node_id: str, payload: dict = Body(...)):
    units = payload.get("units") or []
    return {"ok": True, "pinned": await db.set_pinned(node_id, units)}


@app.get("/api/nodes/{node_id}/logs/{unit:path}")
async def api_logs(node_id: str, unit: str, lines: int = Query(100, ge=1, le=1000)):
    node = await db.get_node(node_id)
    if not node:
        raise HTTPException(404, f"unknown node {node_id}")
    result = await service_logs(node, unit, lines)
    return result.as_dict()


# ---- Incus actions --------------------------------------------------------- #
@app.post("/api/incus/{node_id}/{name}/{action}", dependencies=[Depends(require_admin)])
async def api_incus(node_id: str, name: str, action: str, payload: dict | None = Body(default=None)):
    node = await db.get_node(node_id)
    if not node:
        raise HTTPException(404, f"unknown node {node_id}")
    action = (action or "").lower()
    if action not in ("start", "stop", "restart", "poweroff", "freeze", "unfreeze", "snapshot"):
        raise HTTPException(422, f"unsupported action {action}")
    if node.get("mode") in ("agent_push", "agent_poll"):
        raise HTTPException(
            409,
            f"{node_id} reports through host-agent.py; run the action on the host "
            f"(incus {action} {name}) or switch the node to SSH mode",
        )
    ok, output = await incus_action(node, name, action)
    log.info("incus %s %s on %s -> ok=%s %s", action, name, node_id, ok, output[:200])
    if not ok:
        raise HTTPException(422, output or f"incus {action} {name} failed")
    return {"ok": True, "node_id": node_id, "instance": name, "action": action, "output": output}


# ---- host-agent ingestion -------------------------------------------------- #
def supplied_node_token(
    request: Request,
    token: str | None = Query(None, description="legacy; prefer the X-Node-Token header"),
    x_node_token: str | None = Header(None, alias="X-Node-Token"),
) -> str:
    """Header-first token extraction: query strings land in access logs."""
    return x_node_token or request.headers.get("x-node-token") or token or ""


@app.get("/api/agent/config")
async def agent_config(node_id: str = Query(...), supplied: str = Depends(supplied_node_token)):
    node = await db.get_node(node_id)
    if not node:
        raise HTTPException(404, f"unknown node {node_id}")
    ok, reason = agenthub.authorize(node, supplied, REQUIRE_NODE_TOKEN)
    if not ok:
        log.warning("agent config refused for node %s: %s", node_id, reason)
        raise HTTPException(403, reason)
    return {
        "node": {"id": node["id"], "name": node["name"], "mode": node["mode"]},
        "pinned_services": await db.list_pinned(node_id),
        "tick_seconds": TICK_SECONDS,
        "bmc": {
            "bmc_host": node.get("bmc_host") or "",
            "bmc_user": node.get("bmc_user") or "",
            "bmc_password": node.get("bmc_password") or "",
            "bmc_interface": node.get("bmc_interface") or "lanplus",
            "redfish_url": node.get("redfish_url") or "",
            "redfish_user": node.get("redfish_user") or "",
            "redfish_password": node.get("redfish_password") or "",
        },
    }


@app.post("/api/nodes/{node_id}/register", dependencies=[Depends(require_admin)])
async def api_register_command(node_id: str, request: Request,
                               payload: dict = Body(default_factory=dict)):
    """Mint this node's agent token and return the one command that installs the
    agent on the target host. The token is only ever shown here, once."""
    node = await db.get_node(node_id)
    if not node:
        raise HTTPException(404, f"unknown node {node_id} — create it first")
    token = payload.get("token") or agenthub.new_token()
    # Store whichever token the command will carry: a supplied token that is
    # never persisted hands back an install command whose agent gets 403 on
    # every push, with nothing on the dashboard to say why.
    await db.upsert_node({"id": node_id, "agent_token": token})
    # Prefer an explicit origin from the caller (the browser knows the scheme and
    # host it is actually talking to), else the Host header, else our bind/port.
    origin = (payload.get("server") or "").strip().rstrip("/")
    if not origin:
        fwd_host = request.headers.get("host") or ""
        scheme = request.headers.get("x-forwarded-proto") or ("https" if request.url.scheme == "wss" else "http")
        origin = f"{scheme}://{fwd_host}" if fwd_host else f"http://{HOST}:{PORT}"
    cmd = agent_host.register_command(
        origin, node_id, token,
        insecure=bool(payload.get("insecure")),
        interval=float(payload.get("interval") or TICK_SECONDS),
        port=int(payload.get("agent_port") or node.get("agent_port") or 8091),
    )
    return {
        "ok": True,
        "node_id": node_id,
        "token": token,
        "server": origin,
        "command": cmd,
        "warning": "the token is shown once; it is not stored in a retrievable form",
    }


@app.get("/agent.py", include_in_schema=False)
async def agent_source():
    """The host agent itself, so registration is one pipe: curl … | python3 - --register.
    Stdlib-only by construction (see backend/tests/test_agent_stdlib_only.py), so
    the target host needs no pip, venv or package install."""
    if not AGENT_SOURCE.exists():
        raise HTTPException(404, "host agent source is not present in this deployment")
    return PlainTextResponse(AGENT_SOURCE.read_text(), media_type="text/plain")


@app.post("/api/agent/push")
async def agent_push(request: Request, node_id: str = Query(...), supplied: str = Depends(supplied_node_token)):
    node = await db.get_node(node_id)
    if not node:
        raise HTTPException(404, f"unknown node {node_id} — register it in the UI first")
    ok, reason = agenthub.authorize(node, supplied, REQUIRE_NODE_TOKEN)
    if not ok:
        log.warning("agent push refused for node %s: %s", node_id, reason)
        raise HTTPException(403, reason)
    payload = await request.json()
    if not isinstance(payload, dict) or "sections" not in payload:
        raise HTTPException(422, "payload must contain a 'sections' object")
    agenthub.accept(node_id, payload, payload.get("agent") or {}, ok)
    return {"ok": True, "node_id": node_id, "received_at": time.time()}


@app.post("/api/agent/enroll")
async def agent_enroll(request: Request, payload: dict = Body(default_factory=dict)):
    """Dynamic enrollment: a peer that proves it holds the discovery secret is
    registered automatically and handed a per-node token to start pushing with.

    This is the zero-config path: a host that discovered the collector over mDNS
    or the beacon (or was found on the Incus bridge) calls this with its node id
    and the HMAC proof of the shared secret, and the collector mints a token and
    registers the node in agent_push mode — no operator-typed address, no manual
    token rotation. The token is shown once, like the manual rotate flow.
    """
    if not DISCOVERY_SECRET:
        raise HTTPException(503, "discovery enrollment is disabled: set WP_DISCOVERY_SECRET")
    node_id = (payload.get("node_id") or "").strip()
    nonce = (payload.get("nonce") or "").strip()
    proof = (payload.get("proof") or "").strip()
    if not node_id or not nonce or not proof:
        raise HTTPException(422, "node_id, nonce and proof are required")
    if not discovery.verify_enrollment(DISCOVERY_SECRET, nonce, proof):
        log.warning("agent enroll refused for node %s: bad proof", node_id)
        raise HTTPException(403, "invalid enrollment proof (wrong discovery secret)")
    result = agenthub.enroll(node_id, origin=payload.get("origin", ""), via="http")
    # Persist so the scheduler adopts it and the UI shows it.
    await db.upsert_node({"id": node_id, "name": node_id, "mode": "agent_push",
                          "host": payload.get("origin", ""), "agent_token": result["token"]})
    log.info("discovery: enrolled node %s via http", node_id)
    return {"ok": True, "node_id": node_id, "token": result["token"],
            "mode": result["mode"],
            "warning": "the token is shown once; it is not stored in a retrievable form"}


@app.get("/api/agent/enrolled")
async def agent_enrolled():
    """The dynamically-enrolled peers (discovery panel), newest first."""
    return {"enrolled": agenthub.enrolled(),
            "discovery": {"enabled": DISCOVERY_ENABLED,
                          "secret_set": bool(DISCOVERY_SECRET),
                          "port": DISCOVERY_PORT}}


# ---- WebSocket ------------------------------------------------------------- #
@app.websocket("/ws/telemetry")
async def ws_telemetry(ws: WebSocket, window: float = Query(900, ge=5, le=BACKFILL_SECONDS),
                       nodes: str = Query("", description="comma separated node ids")):
    selection = {n.strip() for n in nodes.split(",") if n.strip()}
    client = await hub.join(ws, window, selection)
    try:
        node_list = await db.list_nodes(redact=False)
        backfill = {}
        for node in node_list:
            nid = node["id"]
            if selection and nid not in selection:
                continue
            series = store.series(nid)
            backfill[nid] = {
                "snapshot": store.snapshot(nid),
                "resolution": series.resolution(window),
                "points": series.history(window, time.time(), 240),
                "summary": series.summary(window),
            }
        await hub.send_to(
            client,
            "hello",
            envelope(
                "hello",
                {
                    "window": window,
                    "tick_seconds": TICK_SECONDS,
                    "history_seconds": HISTORY_SECONDS,
                    "backfill_seconds": BACKFILL_SECONDS,
                    "coarse_seconds": COARSE_STEP_SECONDS,
                    "nodes": [
                        {"id": n["id"], "name": n["name"], "mode": n["mode"], "is_default": n["is_default"]}
                        for n in node_list
                    ],
                    "backfill": backfill,
                },
            ),
        )
        pump = asyncio.create_task(hub.run(client))
        while True:
            try:
                raw = await asyncio.wait_for(ws.receive_text(), timeout=45)
            except asyncio.TimeoutError:
                await ws.send_json(envelope("ping", {}))
                continue
            try:
                msg = json.loads(raw)
            except ValueError:
                continue
            kind = msg.get("type")
            if kind == "subscribe":
                client.window = float(msg.get("window") or client.window)
                wanted = set(msg.get("nodes") or [])
                client.nodes = wanted
                node_rows = await db.list_nodes(redact=False)
                backfill = {}
                for node in node_rows:
                    nid = node["id"]
                    if wanted and nid not in wanted:
                        continue
                    series = store.series(nid)
                    backfill[nid] = {
                        "snapshot": store.snapshot(nid),
                        "resolution": series.resolution(client.window),
                        "points": series.history(client.window, time.time(), 240),
                        "summary": series.summary(client.window),
                    }
                await hub.send_to(client, "hello", envelope(
                    "hello",
                    {
                        "window": client.window,
                        "history_seconds": HISTORY_SECONDS,
                        "backfill_seconds": BACKFILL_SECONDS,
                    "coarse_seconds": COARSE_STEP_SECONDS,
                        "backfill": backfill,
                        "resubscribe": True,
                    },
                ))
            elif kind == "poll":
                await hub.send_to(client, "tick", envelope("tick", _tick_payload(client, node_list)))
            elif kind == "ping":
                await ws.send_json(envelope("pong", {}))
    except WebSocketDisconnect:
        pass
    finally:
        client.alive = False
        await hub.leave(ws)


@app.get("/api/ws/info")
async def ws_info():
    return {
        "url": f"ws://<host>:{PORT}/ws/telemetry?window=900",
        "tick_seconds": TICK_SECONDS,
        "history_seconds": HISTORY_SECONDS,
        "clients": hub.client_count,
    }


# ---- static frontend ------------------------------------------------------- #
if FRONTEND_DIST.exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    @app.get("/{full_path:path}", include_in_schema=False)
    async def spa(full_path: str):
        if full_path.startswith(("api/", "ws/")):
            raise HTTPException(404, "not found")
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(FRONTEND_DIST / "index.html")
else:
    @app.get("/", include_in_schema=False)
    async def not_built():
        return JSONResponse(
            {
                "detail": "frontend not built yet",
                "hint": "run ./run.sh (builds frontend, then serves it from FastAPI on :8090)",
                "api_docs": "/docs",
                "websocket": "/ws/telemetry",
            },
            status_code=200,
        )
