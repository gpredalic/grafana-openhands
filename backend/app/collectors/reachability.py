"""Reachability: is this host up at all, and how long does it take to answer?

This is the floor of the three tracking tiers the collector offers for a machine
nobody can install software on:

  ping  — "is the box up, and how fast did it answer"      (this module)
  snmp  — "what does the box itself report from its MIBs"  (collectors.snmp)
  agent — full hardware telemetry via host-agent.py / the TLS bridge

which is the Checkmk model: a host has a *check level*, and the dashboard has to
say which level a node is at and therefore what it cannot know. Neither tier
here invents a hardware number for a host it only touched at the network layer.

Which probe, and why not ICMP
-----------------------------
"IP ping" is what an operator means, but this stack usually cannot send one:

  * SOCK_RAW / IPPROTO_ICMP needs CAP_NET_RAW -> EPERM measured here (uid 10001).
  * SOCK_DGRAM / IPPROTO_ICMP (the unprivileged ping socket) is gated by
    net.ipv4.ping_group_range, which is `65534 65534` on this host and cannot be
    widened from inside the sandbox (`sysctl: permission denied`).

So the default probe is a **TCP connect**: one async socket to a port we expect
to be open, timed from connect() to the SYN/ACK. The payload says which one it
was (`probe_type`), because a TCP handshake RTT and an ICMP echo RTT are
different measurements and only one of them is being claimed. `icmp` is used
when the OS actually permits an unprivileged echo — the group range is read from
/proc at probe time, so a deployment that opened it gets real pings with no new
dependency and no root.

The 1.5 s tick
--------------
A dead host is the normal case here, not the exception, so the discipline the
BMC/agent/ssh paths already use applies unchanged: one bounded probe, a doubling
back-off window after it fails (base ~20 s, capped ~300 s), and *no* probe at
all while inside the window. An in-window snapshot costs effectively nothing; a
black-holed address costs at most the probe timeout once per window.
Network-bound nodes are fanned out by the scheduler, never serialised.
"""
from __future__ import annotations

import asyncio
import json
import math
import os
import socket
import struct
import time
from dataclasses import dataclass, field

from ..config import (
    PING_DEFAULT_PORT,
    PING_PROBE_SECONDS,
    PING_RETRY_MAX_SECONDS,
    PING_RETRY_SECONDS,
)
from .shell import (
    ENDPOINT_UNREACHABLE,
    NOT_CONFIGURED,
    NO_DATA_YET,
    OK,
    UNAVAILABLE,
    CollectorResult,
)

# Sentinel for substituting shell references into the JSON body.
# The section this module owns. Other modes fill the six hardware sections; a
# ping/snmp node always gets this one, so an offline host can never be mistaken
# for a host whose hardware data is merely unavailable.
REACHABILITY_SECTION = "reachability"

# The six sections every other mode fills with hardware data. A node whose check
# level cannot answer them gets an explicit reason in each one, so the cards say
# what is unknown instead of waiting forever for a frame that never comes.
HARDWARE_SECTIONS = ("system", "thermals", "gpus", "bmc", "incus", "services")

_ICMP_ECHO_REQUEST = 8
_ICMP_ECHO_REPLY = 0
ICMP_HEADER_FMT = "!BBHHH"

# Sampled RTTs kept per endpoint for the sparkline + p50/p95. 60 samples covers
# a ping node's 1.5s tick for ~90s, and an SNMP node's poll window comfortably.
MAX_SAMPLES = 60


class ProbeUnavailable(RuntimeError):
    """The requested probe cannot run here (no privilege, no tool)."""


@dataclass
class ProbeOutcome:
    """What one probe measured. `up` is True only when a reply actually arrived."""

    up: bool
    rtt_ms: float | None = None
    error: str = ""
    # how the answer was obtained: "tcp" | "icmp" | "udp" (folded in from a tier)
    method: str = "tcp"


@dataclass
class ReachabilityState:
    """Per-endpoint bookkeeping: back-off plus what the operator asked for.

    Keyed by endpoint (host:port:method) rather than node id, so two nodes
    pointing at the same address do not double the probe load, and editing the
    address clears the penalty instead of waiting it out — same reasoning as the
    BMC back-off key.
    """

    key: str
    host: str = ""
    port: int = 0
    method: str = "tcp"
    resume_at: float = 0.0
    window: float = 0.0
    last_error: str = ""
    last_up_at: float | None = None
    last_down_at: float | None = None
    attempts: int = 0
    successes: int = 0
    rtt_ms: float | None = None
    history: list[tuple[float, float]] = field(default_factory=list)

    def record(self, outcome: ProbeOutcome, now: float) -> None:
        self.attempts += 1
        self.method = outcome.method or self.method
        if outcome.up:
            self.successes += 1
            self.last_up_at = now
            self.rtt_ms = outcome.rtt_ms
            if outcome.rtt_ms is not None:
                self.history.append((now, round(outcome.rtt_ms, 3)))
                if len(self.history) > MAX_SAMPLES:
                    del self.history[0]
        else:
            self.last_down_at = now
            self.last_error = outcome.error

    def is_up(self) -> bool:
        """Up = it answered at least once, and nothing has failed since."""
        return (self.last_up_at is not None
                and (self.last_down_at is None or self.last_up_at >= self.last_down_at))

    def down_for(self, now: float) -> float | None:
        """Seconds since the endpoint last answered; None if it never has."""
        if self.last_up_at is None:
            return None
        return max(0.0, now - self.last_up_at)

    def stats(self) -> dict:
        values = [v for _ts, v in self.history]
        if not values:
            return {}
        ordered = sorted(values)
        # Nearest-rank p95: with at most 60 samples, interpolating would imply a
        # precision the sample count does not have.
        idx = max(0, math.ceil(0.95 * len(ordered)) - 1)
        return {
            "min_ms": round(min(values), 3),
            "max_ms": round(max(values), 3),
            "avg_ms": round(sum(values) / len(values), 3),
            "p95_ms": round(ordered[idx], 3),
            "samples": len(values),
        }


# endpoint key -> ReachabilityState, shared by every tier that probes.
_states: dict[str, ReachabilityState] = {}


# --------------------------------------------------------------------------- #
# endpoints and state
# --------------------------------------------------------------------------- #
def probe_method(node: dict) -> str:
    """`auto` (prefer ICMP, fall back to TCP) | `tcp` | `icmp`."""
    return (node.get("ping_probe") or "auto").strip().lower()


def ping_target(node: dict) -> tuple[str, int]:
    """Address and port a ping-mode node probes.

    The port is the one thing an operator has to get right, so it is explicit:
    `ping_port` from the registry, else the configured default. A closed port on
    a live host still answers with a RST, which is a valid reachability answer;
    a filtered one times out, which is what the back-off exists for.
    """
    host = (node.get("host") or "").strip()
    port = node.get("ping_port")
    if port in (None, "", 0):
        port = PING_DEFAULT_PORT
    try:
        port = int(port)
    except (TypeError, ValueError):
        port = PING_DEFAULT_PORT
    return host, max(1, min(65535, port))


def _state(host: str, port: int, method: str) -> ReachabilityState:
    key = f"{host}:{port}:{method}"
    state = _states.get(key)
    if state is None:
        state = ReachabilityState(key=key, host=host, port=port, method=method)
        _states[key] = state
    return state


def ping_state(node: dict) -> ReachabilityState:
    host, port = ping_target(node)
    return _state(host, port, probe_method(node))


def record(*, up: bool, host: str, port: int, rtt_ms: float | None = None,
           error: str = "", method: str = "udp", now: float | None = None) -> None:
    """Fold another tier's answer into the reachability bookkeeping.

    An SNMP poll already proves whether the box answers, so the dashboard must
    not dial the same host a second time for the same fact: the poll's own round
    trip becomes the reachability sample.
    """
    now = time.time() if now is None else now
    state = _state(host, port, method)
    state.record(ProbeOutcome(up=up, rtt_ms=rtt_ms, error=error, method=method), now)


def drop(node: dict) -> None:
    """Forget the ping-mode state for a node (deleted, or its target changed)."""
    host, port = ping_target(node)
    _states.pop(f"{host}:{port}:{probe_method(node)}", None)


def drop_endpoint(host: str, port: int, method: str) -> None:
    _states.pop(f"{host}:{port}:{method}", None)


def recorded_section(host: str, port: int, now: float,
                     method: str = "udp") -> dict:
    """The reachability section from what another tier already measured.

    An SNMP poll is itself a reachability measurement, so this renders the
    folded-in sample instead of dialling the same host a second time.
    """
    return section(_state(host, port, method), now)


def known() -> list[str]:
    return sorted(_states)


def next_window(current: float) -> float:
    """Doubling back-off, capped — same shape as the BMC/agent/ssh windows."""
    grown = (current or PING_RETRY_SECONDS) * (2 if current else 1)
    return min(grown, PING_RETRY_MAX_SECONDS)


# --------------------------------------------------------------------------- #
# the probes
# --------------------------------------------------------------------------- #
def _icmp_socket_allowed() -> bool:
    """True when the OS lets this process open an unprivileged ping socket.

    net.ipv4.ping_group_range is "low high"; the kernel only permits the socket
    for a process whose uid or groups fall inside that range.
    """
    try:
        with open("/proc/sys/net/ipv4/ping_group_range", encoding="utf-8") as fh:
            low, _, high = fh.read().strip().partition(" ")
        return int(low) <= os.getuid() <= int(high)
    except (OSError, ValueError):
        return False


async def _tcp_probe(host: str, port: int, timeout: float) -> ProbeOutcome:
    """Timed TCP connect. `up` means the three-way handshake completed."""
    writer = None
    started = time.perf_counter()
    try:
        _reader, writer = await asyncio.wait_for(
            asyncio.open_connection(host, port), timeout=timeout)
    except asyncio.TimeoutError:
        return ProbeOutcome(False, error=f"tcp:{host}:{port} no answer in {timeout:g}s")
    except OSError as exc:
        reason = exc.__class__.__name__
        if exc.strerror:
            reason = f"{reason} ({exc.strerror})"
        return ProbeOutcome(False, error=f"tcp:{host}:{port} {reason}")
    finally:
        if writer is not None:
            try:
                writer.close()
                await writer.wait_closed()
            except OSError:
                pass
    return ProbeOutcome(True, rtt_ms=round((time.perf_counter() - started) * 1000.0, 3))


def _icmp_checksum(data: bytes) -> int:
    if len(data) % 2:
        data += b"\x00"
    total = 0
    for i in range(0, len(data), 2):
        total += (data[i] << 8) + data[i + 1]
    total = (total >> 16) + (total & 0xFFFF)
    total += total >> 16
    return (~total) & 0xFFFF


def _icmp_echo_packet(ident: int, seq: int, payload: bytes) -> bytes:
    header = struct.pack(ICMP_HEADER_FMT, _ICMP_ECHO_REQUEST, 0, 0, ident, seq)
    checksum = _icmp_checksum(header + payload)
    return (struct.pack(ICMP_HEADER_FMT, _ICMP_ECHO_REQUEST, 0, checksum, ident, seq)
            + payload)


def _icmp_reply_matches(data: bytes, ident: int, seq: int) -> bool:
    """True when *data* is the echo reply for our (ident, seq).

    A SOCK_DGRAM ping socket delivers the ICMP message without the IP header;
    a raw socket would deliver it with one, so a leading IPv4 header is skipped
    when present. The kernel rewrites the echo id of a ping socket to the
    socket's port, so a mismatched ident means the reply is someone else's.
    """
    if len(data) >= 20 and (data[0] >> 4) == 4:
        data = data[(data[0] & 0x0F) * 4:]
    if len(data) < 8:
        return False
    rtype, _code, _checksum, rident, rseq = struct.unpack(ICMP_HEADER_FMT, data[:8])
    return rtype == _ICMP_ECHO_REPLY and rident == ident and rseq == seq


async def _icmp_probe(host: str, timeout: float, seq: int = 1) -> ProbeOutcome:
    """ICMP echo over an unprivileged ping socket, if the OS allows it.

    Present so a deployment that opened net.ipv4.ping_group_range gets the
    honest "ip ping" answer with no extra dependency and no root. Under this
    sandbox's default it always raises ProbeUnavailable, and the TCP probe
    answers instead.
    """
    if not _icmp_socket_allowed():
        raise ProbeUnavailable(
            "net.ipv4.ping_group_range does not cover this uid "
            f"({os.getuid()}); unprivileged ICMP needs it widened to include it")
    loop = asyncio.get_running_loop()
    sock = None
    try:
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM, socket.IPPROTO_ICMP)
            sock.setblocking(False)
            # Binding assigns the ident the kernel stamps on the request.
            sock.bind(("0.0.0.0", 0))
            ident = sock.getsockname()[1]
        except OSError as exc:
            raise ProbeUnavailable(
                f"SOCK_DGRAM/ICMP not permitted: {exc.strerror or exc.__class__.__name__}") from exc
        packet = _icmp_echo_packet(ident, seq, b"wp-ping")
        started = time.perf_counter()
        try:
            sock.connect((host, 0))
            await loop.sock_sendall(sock, packet)
            data = await asyncio.wait_for(loop.sock_recv(sock, 1024), timeout=timeout)
        except asyncio.TimeoutError:
            return ProbeOutcome(False, error=f"icmp:{host} no answer in {timeout:g}s",
                                method="icmp")
        except OSError as exc:
            return ProbeOutcome(
                False, error=f"icmp:{host} {exc.strerror or exc.__class__.__name__}",
                method="icmp")
        rtt = (time.perf_counter() - started) * 1000.0
        if not _icmp_reply_matches(data, ident, seq):
            return ProbeOutcome(False, error=f"icmp:{host} reply did not match the request",
                                method="icmp")
        return ProbeOutcome(True, rtt_ms=round(rtt, 3), method="icmp")
    finally:
        if sock is not None:
            try:
                sock.close()
            except OSError:
                pass


async def probe(host: str, port: int, *, method: str = "auto",
                timeout: float | None = None) -> ProbeOutcome:
    """One bounded probe, choosing the method the OS actually allows."""
    budget = PING_PROBE_SECONDS if timeout is None else timeout
    if not host:
        return ProbeOutcome(False, error="no address configured for this node")
    if method == "icmp":
        return await _icmp_probe(host, budget)
    if method == "tcp":
        return await _tcp_probe(host, port, budget)
    # auto: prefer ICMP (what an operator means by "ping"), fall back to TCP.
    try:
        icmp = await _icmp_probe(host, budget)
        if icmp.up:
            return icmp
    except ProbeUnavailable as exc:
        tcp = await _tcp_probe(host, port, budget)
        if not tcp.up:
            tcp.error = f"{tcp.error} (icmp unavailable: {exc})"
        return tcp
    tcp = await _tcp_probe(host, port, budget)
    if tcp.up:
        return tcp
    return icmp if icmp.error else tcp


# --------------------------------------------------------------------------- #
# payload
# --------------------------------------------------------------------------- #
def _source(state: ReachabilityState) -> str:
    if state.method == "icmp":
        return f"icmp:{state.host}"
    if state.method == "udp":
        return f"udp:{state.host}:{state.port}"
    return f"tcp:{state.host}:{state.port}"


def _probe_label(state: ReachabilityState) -> str:
    if state.method == "icmp":
        return "icmp echo"
    if state.method == "udp":
        return "snmp round trip"
    return "tcp connect"


def data_of(state: ReachabilityState, now: float) -> dict:
    """The reachability payload: RTT, up/down, last-seen, and what it is not."""
    down_for = state.down_for(now)
    return {
        "host": state.host,
        "port": state.port,
        "probe_type": _probe_label(state),
        "method": state.method,
        "up": state.is_up(),
        "rtt_ms": round(state.rtt_ms, 3) if state.rtt_ms is not None else None,
        "last_up_at": round(state.last_up_at, 3) if state.last_up_at else None,
        "last_seen_age_seconds": round(down_for, 1) if down_for is not None else None,
        "attempts": state.attempts,
        "successes": state.successes,
        "failures": state.attempts - state.successes,
        "backoff_seconds": round(state.window, 1) if state.window else 0,
        "rtt_stats": state.stats(),
    }


def section(state: ReachabilityState, now: float) -> dict:
    """Render the recorded state as a section payload, dialling nothing."""
    data = data_of(state, now)
    if state.attempts == 0:
        return CollectorResult(
            UNAVAILABLE, _source(state),
            f"no probe of {state.host or '(no address)'}:{state.port} yet",
            data, [f"{state.key}"], NO_DATA_YET).as_dict()
    if state.is_up():
        return CollectorResult(
            OK, _source(state),
            f"{_probe_label(state)} answered in {state.rtt_ms:g} ms",
            data, [_source(state)],
        ).as_dict()
    return CollectorResult(
        UNAVAILABLE, _source(state),
        f"{state.host}:{state.port} not answering ({state.last_error})",
        data, [_source(state)], ENDPOINT_UNREACHABLE).as_dict()


# --------------------------------------------------------------------------- #
# ping-mode collection
# --------------------------------------------------------------------------- #
async def collect_ping(node: dict, now: float | None = None) -> CollectorResult:
    """One bounded reachability check for one ping-mode node.

    Never raises and never blocks longer than the probe budget: the scheduler
    fans these out per node, and a dead host is the case that must cost nothing.
    """
    now = time.time() if now is None else now
    host, port = ping_target(node)
    state = ping_state(node)
    if not host:
        return CollectorResult(
            UNAVAILABLE, f"tcp:{port}",
            "no address for this node — set Host / address in + Add Node",
            data_of(state, now), [], NOT_CONFIGURED)

    if state.resume_at > now:
        # Inside the penalty window: pay nothing, not even a probe. `attempted`
        # stays truthful — nothing was dialled this tick.
        remaining = int(state.resume_at - now) + 1
        return CollectorResult(
            UNAVAILABLE, _source(state),
            f"host unreachable ({state.last_error}); next probe in ~{remaining}s",
            data_of(state, now), [f"{state.key} (paused)"], ENDPOINT_UNREACHABLE)

    outcome = await probe(host, port, method=probe_method(node))
    state.record(outcome, now)
    if outcome.up:
        state.resume_at = 0.0
        state.window = 0.0
        state.last_error = ""
        return CollectorResult(
            OK, _source(state),
            f"{_probe_label(state)} answered in {outcome.rtt_ms:g} ms",
            data_of(state, now), [_source(state)])

    state.window = next_window(state.window)
    state.resume_at = now + state.window
    return CollectorResult(
        UNAVAILABLE, _source(state),
        f"{outcome.error}; next probe in ~{int(state.window)}s",
        data_of(state, now), [_source(state)], ENDPOINT_UNREACHABLE)


def gap_sections(reason: str, message: str, source: str) -> dict:
    """The six hardware sections, honestly labelled as unknown at this tier."""
    return {
        name: {"status": UNAVAILABLE, "reason": reason, "source": source,
               "message": message, "data": {}, "attempted": []}
        for name in HARDWARE_SECTIONS
    }


async def collect_ping_snapshot(node: dict, now: float | None = None) -> dict:
    """A full snapshot for one ping-mode node: reachability + explicit gaps.

    Assembled here so the scheduler's dispatch stays a single branch and a ping
    node always lands a frame. The hardware sections say `not_configured` —
    never `ok` — because no agent runs on this host to answer them.
    """
    now = time.time() if now is None else now
    started = time.perf_counter()
    payload = (await collect_ping(node, now)).as_dict()
    return {
        "node_id": node.get("id"),
        "ts": now,
        "duration_ms": round((time.perf_counter() - started) * 1000.0, 1),
        "collected_by": "reachability:ping",
        "mode": "ping",
        "sections": {
            REACHABILITY_SECTION: payload,
            **gap_sections(
                NOT_CONFIGURED,
                "ping mode measures reachability only: no host-agent runs on this node, "
                "so CPU/RAM/disk/GPU/BMC are not known here. Register it as "
                "host-agent (push/poll), SSH, or SNMP for anything beyond up/down.",
                "reachability",
            ),
        },
    }


# --------------------------------------------------------------------------- #
# operator-facing registration
# --------------------------------------------------------------------------- #
# --------------------------------------------------------------------------- #
# operator-facing registration
# --------------------------------------------------------------------------- #
def curl_json(origin: str, path: str, fields: dict) -> str:
    """One curl POST that registers a node, with no credential in the command.

    The body is configuration only — address, port, mode. Two failures this
    shape avoids, both observed here:

      * Splicing a shell reference into the JSON (`"community": "$VAR"`) broke
        the request as soon as the value contained a space, because the body
        stopped being valid JSON — the collector answered 422 and the node was
        never created.
      * A credential typed into the command line is world-readable through
        /proc/<pid>/cmdline and stays in shell history, which is why the agent
        token lives in a 0600 env file and why net-snmp blanks its own -c/-A/-X.

    Secrets therefore belong to the modal (where redact-on-GET and keep-if-blank
    are already enforced and tested) or to a stdin body. The admin token is the
    one expansion, and only when the operator has set it: `${VAR:+…}` emits the
    header line just for a LAN-bound collector, so the loopback default needs
    nothing and no value ever appears in the pasted text.
    """
    for key, value in fields.items():
        if isinstance(value, str) and "$" in value:
            raise ValueError(
                f"{key} must not contain '$': a credential does not belong in a "
                "registration command (set it in + Add Node / BMC instead)")
    body = json.dumps(fields).replace("\\", "\\\\").replace('"', '\\"')
    lines = [
        f'url = "{origin.rstrip("/")}{path}"',
        'header = "content-type: application/json"',
        # The whole config line is inside the substitution: an unquoted
        # `header = x-admin-token: …` is not valid curl config and curl drops it
        # silently, which reads as a mysterious 403. Measured both ways here.
        '${WP_ADMIN_TOKEN:+"header = \\"x-admin-token: $WP_ADMIN_TOKEN\\""}',
        f'data = "{body}"',
    ]
    return "curl -fsSL -K - <<CURLCFG\n" + "\n".join(lines) + "\nCURLCFG"


def register_command(origin: str, node_id: str, host: str, port: int,
                     *, name: str | None = None, probe: str = "auto") -> str:
    """The one command that registers a headless box by IP and checks it is up.

    Nothing is installed on the target: a ping node answers the question the
    operator asked ("is the hardware still up?") from the collector side alone.
    """
    return curl_json(origin, "/api/nodes", {
        "id": node_id,
        "name": name or node_id,
        "host": host,
        "mode": "ping",
        "ping_port": int(port),
        "ping_probe": probe,
        "enabled": 1,
    })
