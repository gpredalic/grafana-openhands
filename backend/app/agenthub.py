"""Ingest registry for host-agent pushes.

A node whose mode is `agent_push` never gets probed from the server; the agent on
that host pushes a full telemetry payload to /api/agent/push and the scheduler
just adopts it (marking `stale` once it ages past AGENT_PUSH_TTL). This keeps the
1.5s UI loop honest about which host actually produced the numbers.
"""
from __future__ import annotations

import hashlib
import secrets
import time

from .config import AGENT_PUSH_TTL

# node_id -> {received_at, agent_ts, payload, agent_meta}
_PUSHED: dict[str, dict] = {}


def token_fingerprint(token: str) -> str:
    return hashlib.sha256((token or "").encode()).hexdigest()[:16]


def new_token() -> str:
    return secrets.token_urlsafe(24)


def authorize(node: dict, supplied: str, require_token: bool) -> tuple[bool, str]:
    """Return (ok, reason) for an agent-facing request.

    A node with a token must present it. A node *without* a token is rejected too
    when enforcement is on: otherwise any host that guesses a node id could inject
    telemetry, or read the BMC/Redfish credentials handed back by /api/agent/config.
    """
    expected = (node or {}).get("agent_token") or ""
    supplied = supplied or ""
    if expected:
        if not secrets.compare_digest(supplied, expected):
            return False, "invalid node token"
        return True, ""
    if require_token:
        return False, ("node has no agent token — generate one with "
                       "POST /api/nodes/{id}/token (or the Add Node / BMC modal)")
    return True, ""


def accept(node_id: str, payload: dict, agent_meta: dict, token_ok: bool) -> dict:
    entry = {
        "received_at": time.time(),
        "agent_ts": float(payload.get("ts") or time.time()),
        "payload": payload,
        "agent_meta": agent_meta,
        "token_ok": token_ok,
    }
    _PUSHED[node_id] = entry
    return entry


def latest(node_id: str) -> dict | None:
    return _PUSHED.get(node_id)


def age(node_id: str) -> float | None:
    entry = _PUSHED.get(node_id)
    return None if not entry else time.time() - entry["received_at"]


def is_fresh(node_id: str) -> bool:
    entry_age = age(node_id)
    return entry_age is not None and entry_age <= AGENT_PUSH_TTL


def drop(node_id: str) -> None:
    _PUSHED.pop(node_id, None)


def known() -> list[str]:
    return sorted(_PUSHED)


# --------------------------------------------------------------------------- #
# Dynamic enrollment (zero-config discovery)
# --------------------------------------------------------------------------- #
# A peer that proves it holds the shared discovery secret (via the beacon layer,
# or via the /api/agent/enroll HTTP endpoint) is enrolled automatically: the
# collector mints a per-node token, registers the node in agent_push mode, and
# hands the token back so the peer can start pushing immediately. This is what
# lets additional remote hosts / BMCs enroll dynamically from the UI panel with
# no operator-typed address.
_ENROLLED: dict[str, dict] = {}


def enroll(node_id: str, origin: str = "", via: str = "manual") -> dict:
    """Register (or refresh) a dynamically-enrolled node and mint its token.

    Returns {node_id, token, mode}. The token is shown once (like the manual
    rotate flow); the caller is responsible for persisting it on the peer.
    """
    token = new_token()
    _ENROLLED[node_id] = {
        "node_id": node_id,
        "origin": origin,
        "via": via,
        "token": token,
        "enrolled_at": time.time(),
    }
    return {"node_id": node_id, "token": token, "mode": "agent_push"}


def enrolled() -> list[dict]:
    return sorted(_ENROLLED.values(), key=lambda e: e["enrolled_at"], reverse=True)


def is_enrolled(node_id: str) -> bool:
    return node_id in _ENROLLED
