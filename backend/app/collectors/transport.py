"""Node execution transport.

`local` runs collectors in-process on this machine; `ssh` wraps the same command
line so the identical collector works against a remote node over SSH.
Agent-push/agent-poll nodes never reach this module (their payloads are
assembled by the agent and ingested by the scheduler instead).
"""
from __future__ import annotations

import shlex

from .shell import run


def node_cmd(node: dict, cmd: list[str]) -> list[str]:
    mode = (node.get("mode") or "local").lower()
    if mode != "ssh":
        return cmd
    host = node.get("host") or ""
    user = node.get("ssh_user") or ""
    target = f"{user}@{host}" if user else host
    port = str(node.get("ssh_port") or 22)
    remote = " ".join(shlex.quote(part) for part in cmd)
    return [
        "ssh",
        "-o", "BatchMode=yes",
        "-o", "ConnectTimeout=4",
        "-o", "StrictHostKeyChecking=accept-new",
        "-p", port,
        target,
        remote,
    ]


async def exec_on(node: dict, cmd: list[str], timeout: float = 3.5) -> tuple[int, str, str]:
    return await run(node_cmd(node, cmd), timeout=timeout)


def transport_label(node: dict) -> str:
    mode = (node.get("mode") or "local").lower()
    if mode == "ssh":
        host = node.get("host") or "?"
        user = node.get("ssh_user") or ""
        return f"ssh:{(user + '@' if user else '') + host}"
    return "local"
