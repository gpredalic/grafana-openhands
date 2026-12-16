"""SNMP mode: read the device's own MIBs when it runs no host agent.

The middle tier of the three tracking levels (see collectors.reachability for
the tier above and below):

  ping  — is the box up, and how long did it take to answer
  snmp  — what the box itself reports from its MIBs          (this module)
  agent — full hardware telemetry via host-agent.py / the TLS bridge

Everything here is read-only GET/GETNEXT. No SET PDU is ever built, so the
collector cannot change a device, and the OID list is bounded rather than "walk
the whole tree" — an unbounded walk of a big switch table would own the tick.

Two backends, one vocabulary
----------------------------
`pysnmp` (in-process) and the `net-snmp` CLI (`snmpget`/`snmpwalk`) are both
supported: whichever is importable/installed is used, and if neither is, the
section reports `unavailable` + `reason: tool_missing` exactly like the ipmitool
path does — never a value that was not read. The reason both exist is that this
collector gets installed on machines whose package lists are owned elsewhere, so
neither backend can be assumed.

Measured here against a real agent (net-snmp 5.9.4 snmpd, pysnmp 7.1.36):
  * pysnmp: ~113 ms when a SnmpEngine is built per poll, ~2.7 ms when one engine
    is shared — so the engine is module-level, not per request.
  * CLI: ~14 ms per call.
  * net-snmp scrubs the community and the v3 passphrases out of its own argv
    (verified by reading /proc/<pid>/cmdline while a request was in flight), so
    the credential is not world-readable for the life of the process. It is
    still briefly visible across the exec boundary, which is why pysnmp — secret
    on the heap only — is the preferred backend.

Timing
------
UDP gives no refusal when a device is silent: the only signal is a timeout. So
every request carries a short timeout with zero retries, the whole poll carries
an outer budget, and a device that does not answer enters the same doubling
back-off window the BMC/agent/ping paths use (base ~20 s, capped ~300 s) and
costs nothing while inside it. The poll's round trip is also folded into the
reachability tier (reachability.record), so an SNMP node shows one honest RTT
series instead of two probes for the same host.
"""
from __future__ import annotations

import asyncio
import hashlib
import logging
import re
import time
from dataclasses import dataclass, field

from ..config import (
    SNMP_BULK_REPETITIONS,
    SNMP_MAX_ROWS,
    SNMP_PORT,
    SNMP_POLL_BUDGET_SECONDS,
    SNMP_RETRY_MAX_SECONDS,
    SNMP_RETRY_SECONDS,
    SNMP_TIMEOUT_SECONDS,
)
from . import reachability
from .shell import (
    ENDPOINT_UNREACHABLE,
    NOT_CONFIGURED,
    OK,
    TOOL_MISSING,
    UNAVAILABLE,
    CollectorResult,
    which,
)

log = logging.getLogger("wp.snmp")

SNMP_SECTION = "snmp"

# Scalars: one GET PDU for identity + uptime + the UCD memory/load readings.
# Every OID here was verified against a live agent before it was listed.
CORE_OIDS = {
    "sysDescr": "1.3.6.1.2.1.1.1.0",
    "sysUpTime": "1.3.6.1.2.1.1.3.0",
    "sysName": "1.3.6.1.2.1.1.5.0",
    "sysLocation": "1.3.6.1.2.1.1.6.0",
    "ifNumber": "1.3.6.1.2.1.2.1.0",
    "hrSystemUptime": "1.3.6.1.2.1.25.1.1.0",
}
# ucd-snmp host extensions: absent on printers/switches and not valid for v1,
# so they ride in the same GET but are allowed to come back empty.
HOST_OIDS = {
    "memTotal_kb": "1.3.6.1.4.1.2021.4.5.0",
    "memAvail_kb": "1.3.6.1.4.1.2021.4.4.0",
    "memBuffer_kb": "1.3.6.1.4.1.2021.4.14.0",
    "memCached_kb": "1.3.6.1.4.1.2021.4.15.0",
    "load_1m": "1.3.6.1.4.1.2021.10.1.3.1",
    "load_5m": "1.3.6.1.4.1.2021.10.1.3.2",
    "load_15m": "1.3.6.1.4.1.2021.10.1.3.3",
}
# Table columns, each read with a row cap. Verified against net-snmp 5.9.4.
STORAGE_TYPE = "1.3.6.1.2.1.25.2.3.1.2"
STORAGE_DESCR = "1.3.6.1.2.1.25.2.3.1.3"
STORAGE_ALLOC = "1.3.6.1.2.1.25.2.3.1.4"
STORAGE_SIZE = "1.3.6.1.2.1.25.2.3.1.5"
STORAGE_USED = "1.3.6.1.2.1.25.2.3.1.6"
PROCESSOR_LOAD = "1.3.6.1.2.1.25.3.3.1.2"
IF_DESCR = "1.3.6.1.2.1.2.2.1.2"
IF_OPER = "1.3.6.1.2.1.2.2.1.8"
IF_HC_IN = "1.3.6.1.2.1.31.1.1.1.6"
IF_HC_OUT = "1.3.6.1.2.1.31.1.1.1.10"
LM_TEMP_DEVICE = "1.3.6.1.4.1.2021.13.16.2.1.2"
LM_TEMP_VALUE = "1.3.6.1.4.1.2021.13.16.2.1.3"

# Symbolic names for the columns, so the payload can say what it read without
# the operator having to decode an OID.
WALK_LABELS = {
    "hrStorageType": STORAGE_TYPE,
    "hrStorageDescr": STORAGE_DESCR,
    "hrStorageAllocationUnits": STORAGE_ALLOC,
    "hrStorageSize": STORAGE_SIZE,
    "hrStorageUsed": STORAGE_USED,
    "hrProcessorLoad": PROCESSOR_LOAD,
    "ifDescr": IF_DESCR,
    "ifOperStatus": IF_OPER,
    "ifHCInOctets": IF_HC_IN,
    "ifHCOutOctets": IF_HC_OUT,
    "lmTempSensorsDevice": LM_TEMP_DEVICE,
    "lmTempSensorsValue": LM_TEMP_VALUE,
}
WALKS = {
    "storage": (STORAGE_TYPE, STORAGE_DESCR, STORAGE_ALLOC, STORAGE_SIZE, STORAGE_USED),
    "processors": (PROCESSOR_LOAD,),
    "interfaces": (IF_DESCR, IF_OPER, IF_HC_IN, IF_HC_OUT),
    "temperatures": (LM_TEMP_DEVICE, LM_TEMP_VALUE),
}
# Flattened once: a GETBULK answer for column X can be the next *visible* OID
# after X, so the set of asked-for columns is what attributes an answer.
_ALL_COLUMNS = [column for columns in WALKS.values() for column in columns]

HR_STORAGE_TYPES = {
    "1.3.6.1.2.1.25.2.1.1": "other",
    "1.3.6.1.2.1.25.2.1.2": "ram",
    "1.3.6.1.2.1.25.2.1.3": "swap",
    "1.3.6.1.2.1.25.2.1.4": "disk",
    "1.3.6.1.2.1.25.2.1.5": "cdrom",
    "1.3.6.1.2.1.25.2.1.6": "tape",
    "1.3.6.1.2.1.25.2.1.7": "ftp",
}
IF_OPER_STATUS = {1: "up", 2: "down", 3: "testing", 4: "unknown",
                  5: "dormant", 6: "notPresent", 7: "lowerLayerDown"}

# A switch with 200 ports must not own the tick: rows per column and requests
# per poll are both capped, and the whole poll runs under one deadline.
MAX_ROWS = SNMP_MAX_ROWS
MAX_CELLS = 12
MAX_TABLE_ROWS = 20
# Two round trips per poll where the protocol allows it: one GET for the
# scalars, one GETBULK for every table column. Measured against a live
# net-snmp 5.9.4 agent: 2 requests ≈ 380 ms (full agent), ≈ 56 ms (an agent
# whose view only exposes system+interfaces), one 0.8 s timeout for a silent
# device. Walking each column separately cost 12 round trips for the same data.
MAX_NEXT_ROUNDS = 6
MAX_BULK_ROUNDS = 4

_MISSING_MARKERS = ("no such instance", "no such object", "end of mib view",
                    "no such name")
_TIMEOUT_MARKERS = ("timeout", "timed out", "no response", "no route",
                    "unreachable")


class SnmpError(Exception):
    """A request could not be completed: timeout, refused, or unparsable."""


def state_key(node: dict) -> str:
    """Back-off key: endpoint + version + a fingerprint of the credential.

    The secret itself never goes in the key — keys are printed in payload
    messages and the attempted list. The fingerprint is what keeps two nodes
    aimed at one device with *different* credentials from sharing a penalty:
    without it a node with a wrong community backs off a node that is working.
    """
    host, port = snmp_target(node)
    creds = credentials(node)
    secret = creds["user"] if creds["version"] == "3" else creds["community"]
    digest = hashlib.sha256(secret.encode("utf-8")).hexdigest()[:12] if secret else "none"
    return f"{host}:{port}:v{creds['version']}:{digest}"


def snmp_target(node: dict) -> tuple[str, int]:
    """Address and UDP port polled. `snmp_host` lets a node's SNMP endpoint be a
    different interface from its data address (BMC vs LAN on the same box)."""
    host = (node.get("snmp_host") or node.get("host") or "").strip()
    try:
        port = int(node.get("snmp_port") or SNMP_PORT)
    except (TypeError, ValueError):
        port = SNMP_PORT
    return host, max(1, min(65535, port))


def version_of(node: dict) -> str:
    version = str(node.get("snmp_version") or "2c").strip().lower().lstrip("v")
    return version if version in ("1", "2c", "3") else "2c"


def credentials(node: dict) -> dict:
    """Secret material for one node. Never in a payload, never in a log line."""
    version = version_of(node)
    return {
        "version": version,
        "community": node.get("snmp_community") or "",
        "user": node.get("snmp_v3_user") or "",
        "auth_protocol": node.get("snmp_v3_auth_protocol") or "",
        "auth_password": node.get("snmp_v3_auth_password") or "",
        "priv_protocol": node.get("snmp_v3_priv_protocol") or "",
        "priv_password": node.get("snmp_v3_priv_password") or "",
    }


def config_gap(node: dict) -> str:
    """Why this node cannot be polled yet, in the operator's vocabulary."""
    host, _port = snmp_target(node)
    if not host:
        return "no SNMP address for this node — set Host / address in + Add Node"
    creds = credentials(node)
    if creds["version"] == "3" and not creds["user"]:
        return "SNMPv3 needs a security name (user) — set it in + Add Node"
    if creds["version"] != "3" and not creds["community"]:
        return "no SNMP community set for this node — set it in + Add Node"
    return ""


def backend_name() -> str:
    """Which SNMP client this process will actually use."""
    try:
        import pysnmp  # noqa: F401  (probe: the import is the check)
        return "pysnmp"
    except ImportError:
        pass
    if which("snmpget"):
        return "net-snmp"
    return "none"


@dataclass
class PollState:
    """Back-off and last-measured readings for one SNMP target."""

    key: str
    resume_at: float = 0.0
    window: float = 0.0
    last_error: str = ""
    last_ok_at: float | None = None
    last_attempt_ok: bool = False
    attempts: int = 0
    successes: int = 0
    rtt_ms: float | None = None
    data: dict = field(default_factory=dict)
    coverage: dict = field(default_factory=dict)


_states: dict[str, PollState] = {}


def _state(node: dict) -> PollState:
    key = state_key(node)
    state = _states.get(key)
    if state is None:
        state = PollState(key=key)
        _states[key] = state
    return state


def next_window(current: float) -> float:
    grown = (current or SNMP_RETRY_SECONDS) * (2 if current else 1)
    return min(grown, SNMP_RETRY_MAX_SECONDS)


def drop(node: dict) -> None:
    key = state_key(node)
    _states.pop(key, None)
    host, port = snmp_target(node)
    reachability.drop_endpoint(host, port, "udp")


def known() -> list[str]:
    return sorted(_states)


# --------------------------------------------------------------------------- #
# pysnmp backend
# --------------------------------------------------------------------------- #
_engine = None

AUTH_PROTOCOLS = {
    "MD5": "usmHMACMD5AuthProtocol",
    "SHA": "usmHMACSHAAuthProtocol",
    "SHA224": "usmHMAC128SHA224AuthProtocol",
    "SHA256": "usmHMAC192SHA256AuthProtocol",
    "SHA384": "usmHMAC256SHA384AuthProtocol",
    "SHA512": "usmHMAC384SHA512AuthProtocol",
}
PRIV_PROTOCOLS = {
    "AES": "usmAesCfb128Protocol",
    "AES192": "usmAesCfb192Protocol",
    "AES256": "usmAesCfb256Protocol",
    "DES": "usmDESPrivProtocol",
    "3DES": "usm3DESEDEPrivProtocol",
}


_engine_loop = None


def _snmp_engine():
    """One SnmpEngine per event loop.

    Building it per poll costs ~110 ms of digest/transport setup on top of the
    round trip (measured), so it is cached; a shared engine brings a warm GET to
    ~2.7 ms, which is what keeps an SNMP node inside the tick budget.

    It is cached *per loop* because the engine's transport dispatcher binds to
    the loop that existed when it was built. Reusing one engine across loops —
    which every `asyncio.run()` in a test process, or a restart of the
    scheduler, produces — silently hangs or errors, so the engine is rebuilt
    when the running loop changes.
    """
    global _engine, _engine_loop
    loop = asyncio.get_running_loop()
    if _engine is None or _engine_loop is not loop:
        from pysnmp.entity.engine import SnmpEngine
        _engine = SnmpEngine()
        _engine_loop = loop
    return _engine


def _protocol(hlapi, table: dict, name: str, default: str):
    key = (name or "").upper().replace("-", "").replace("_", "")
    attr = table.get(key, table[default])
    return getattr(hlapi, attr)


def _auth(node: dict):
    """CommunityData / UsmUserData for the node. Secrets stay in process memory."""
    from pysnmp.hlapi.asyncio import CommunityData, UsmUserData

    creds = credentials(node)
    if creds["version"] == "3":
        if not creds["auth_password"]:
            return UsmUserData(creds["user"])
        hlapi = _hlapi()
        auth = _protocol(hlapi, AUTH_PROTOCOLS, creds["auth_protocol"], "SHA")
        if not creds["priv_password"]:
            return UsmUserData(creds["user"], creds["auth_password"],
                               authProtocol=auth)
        priv = _protocol(hlapi, PRIV_PROTOCOLS, creds["priv_protocol"], "AES")
        return UsmUserData(creds["user"], creds["auth_password"], creds["priv_password"],
                           authProtocol=auth, privProtocol=priv)
    return CommunityData(creds["community"] or "public",
                         mpModel=0 if creds["version"] == "1" else 1)


def _hlapi():
    import pysnmp.hlapi.asyncio as hlapi
    return hlapi


def _numeric(oid) -> str:
    """Canonical numeric OID key for a varbind or CLI output line.

    pysnmp hands back "1.3.6.1.2.1.1.1.0" and the net-snmp CLI (-On) prints
    ".1.3.6.1.2.1.1.1.0"; the OID table is written without the leading dot, so
    one normalisation keeps both backends matching the same keys.
    """
    return str(oid).strip().lstrip(".")


async def _pysnmp_get(oids: list[str], node: dict, timeout: float) -> dict[str, str]:
    hlapi = _hlapi()
    transport = await _transport(node, timeout)
    err, status, _rid, values = await hlapi.get_cmd(
        _snmp_engine(), _auth(node), transport, hlapi.ContextData(),
        *_varbinds_for(oids))
    if err is not None:
        raise SnmpError(_describe_error(err))
    if status:
        raise SnmpError(f"agent returned error-status {status} "
                        "(unsupported OID or credentials for this device)")
    return _varbinds(values)


def _varbinds(values) -> dict[str, str]:
    """Numeric OID -> value text, skipping the protocol's own "not there" answers.

    A missing scalar arrives as a NoSuchObject/NoSuchInstance/EndOfMibView value
    whose prettyPrint() is prose; that is a real answer about the device, not a
    read, so it must not be parsed as a number.
    """
    out: dict[str, str] = {}
    for pair in values:
        oid, value = pair[0], pair[1]
        text = value.prettyPrint()
        if _is_missing(text):
            continue
        out[_numeric(oid)] = text.strip().strip('"')
    return out


def _is_missing(text: str) -> bool:
    low = (text or "").lower()
    return any(m in low for m in _MISSING_MARKERS)


def _column_of(oid: str) -> str:
    """Which requested column an answer belongs to.

    A GETBULK walks past the requested column into its neighbours — on a device
    whose view hides the requested column, the answer is the next visible OID,
    not the one asked for. Assigning by longest matching prefix keeps those rows
    out of the wrong table instead of silently mislabelling them.
    """
    best = ""
    for column in _ALL_COLUMNS:
        if oid.startswith(column + ".") and len(column) > len(best):
            best = column
    return best


async def _pysnmp_bulk(columns: list[str], node: dict, timeout: float,
                       reps: int) -> tuple[dict[str, list[tuple[str, str]]], bool]:
    """GETBULK for every table column, advancing until the row cap or the rounds run out.

    Asking for more repetitions does not get more rows: the agent answers up to
    its maxPDUSize (net-snmp returned 8 rows for all 12 columns whether we asked
    for 20 or 60), so the rows past that are reached by re-bulking from the last
    OID seen in each column. SNMPv1 has no GETBULK, so v1 nodes use the bounded
    GETNEXT sweep below instead of pretending the PDU exists.

    Returns (rows, truncated): truncated is True when the cap was hit while a
    column still had more rows, so the payload can say the reading is partial.
    """
    hlapi = _hlapi()
    transport = await _transport(node, timeout)
    auth = _auth(node)
    rows: dict[str, list[tuple[str, str]]] = {}
    cursors = list(columns)
    truncated = False
    for _round in range(MAX_BULK_ROUNDS):
        if not cursors:
            break
        err, status, _rid, values = await hlapi.bulk_cmd(
            _snmp_engine(), auth, transport, hlapi.ContextData(),
            0, reps, *_varbinds_for(cursors))
        if err is not None:
            if rows:
                break
            raise SnmpError(_describe_error(err))
        if status:
            break
        grouped = _group_columns(values)
        cursors = []
        for column, found in grouped.items():
            rows.setdefault(column, []).extend(found)
            if len(rows[column]) >= MAX_ROWS and found:
                truncated = True
            elif found:
                cursors.append(found[-1][0])
    for column in list(rows):
        rows[column] = sorted(rows[column], key=lambda pair: pair[0])[:MAX_ROWS]
    return rows, truncated


async def _pysnmp_next_sweep(columns: list[str], node: dict,
                             timeout: float) -> tuple[dict[str, list[tuple[str, str]]], bool]:
    """v1 table read: all columns advance together in one GETNEXT per round.

    Capped at MAX_NEXT_ROUNDS round trips, so a v1 device with a huge interface
    table still costs a bounded slice of the poll instead of a full walk.
    """
    hlapi = _hlapi()
    transport = await _transport(node, timeout)
    auth = _auth(node)
    rows: dict[str, list[tuple[str, str]]] = {}
    cursors = list(columns)
    truncated = False
    for _round in range(MAX_NEXT_ROUNDS):
        if not cursors:
            break
        err, status, _rid, values = await hlapi.next_cmd(
            _snmp_engine(), auth, transport, hlapi.ContextData(),
            *_varbinds_for(cursors))
        if err is not None:
            if rows:
                break
            raise SnmpError(_describe_error(err))
        if status:
            break
        grouped = _group_columns(values)
        cursors = []
        for column, found in grouped.items():
            rows.setdefault(column, []).extend(found)
            last = found[-1][0]
            if len(rows[column]) >= MAX_ROWS:
                truncated = True
            elif last != column:
                cursors.append(last)
    for column in list(rows):
        rows[column] = sorted(rows[column], key=lambda pair: pair[0])[:MAX_ROWS]
    return rows, truncated


async def _transport(node: dict, timeout: float):
    from pysnmp.hlapi.asyncio import UdpTransportTarget
    host, port = snmp_target(node)
    return await UdpTransportTarget.create(
        (host, port), timeout=min(timeout, SNMP_TIMEOUT_SECONDS), retries=0)


def _varbinds_for(oids: list[str]):
    """ObjectTypes with MIB name/value lookup disabled.

    lookupNames=True would pull MIB modules into every poll and hand back
    symbolic varbind names, which is exactly what the numeric parsers below
    match on.
    """
    from pysnmp.hlapi.asyncio import ObjectIdentity, ObjectType
    return [ObjectType(ObjectIdentity(oid, lookupNames=False, lookupValues=False))
            for oid in oids]


def _group_columns(values) -> dict[str, list[tuple[str, str]]]:
    rows: dict[str, list[tuple[str, str]]] = {}
    for pair in values:
        oid, value = pair[0], pair[1]
        text = value.prettyPrint()
        if _is_missing(text):
            continue
        name = _numeric(oid)
        column = _column_of(name)
        if not column:
            continue
        rows.setdefault(column, []).append((name, text.strip().strip('"')))
    return rows


def _describe_error(err) -> str:
    text = str(err).strip() or err.__class__.__name__
    low = text.lower()
    # Report an auth failure without repeating what was refused.
    if "digest" in low or "auth" in low or "usm" in low or "security name" in low:
        return "agent refused the configured credentials"
    return text[:120]


# --------------------------------------------------------------------------- #
# net-snmp CLI backend
# --------------------------------------------------------------------------- #
_VALUE_RE = re.compile(r"^(?P<oid>\.[\d.]+)\s*=\s*(?P<type>[A-Za-z0-9_()]+):\s*(?P<value>.*)$")


def _cli_base_args(node: dict) -> list[str]:
    """Common argv for snmpget/snmpwalk. net-snmp blanks the community and v3
    passphrases in its own argv; see the module docstring for what was measured."""
    creds = credentials(node)
    args = ["-On", "-t", f"{SNMP_TIMEOUT_SECONDS:g}", "-r", "0"]
    if creds["version"] == "3":
        level = ("authPriv" if creds["priv_password"]
                 else "authNoPriv" if creds["auth_password"] else "noAuthNoPriv")
        args += ["-v3", "-u", creds["user"], "-l", level]
        if creds["auth_password"]:
            args += ["-a", creds["auth_protocol"] or "SHA", "-A", creds["auth_password"]]
        if creds["priv_password"]:
            args += ["-x", creds["priv_protocol"] or "AES", "-X", creds["priv_password"]]
    else:
        args += ["-v" + creds["version"], "-c", creds["community"] or "public"]
    return args


def _parse_cli(text: str) -> dict[str, str]:
    out: dict[str, str] = {}
    for line in text.splitlines():
        match = _VALUE_RE.match(line.strip())
        if not match:
            continue
        value = match.group("value").strip()
        if any(m in value.lower() for m in _MISSING_MARKERS):
            continue
        out[_numeric(match.group("oid"))] = value.strip('"')
    return out


async def _cli_request(binary: str, args: list[str], endpoint: str, oids: list[str],
                       timeout: float) -> tuple[dict[str, str], str]:
    """Run one net-snmp client. The agent address goes before the OIDs: the
    CLI's positional grammar is `[options] AGENT OID [OID]...`, and appending
    the address after the OIDs makes snmpget try to resolve an OID as a name."""
    from .shell import run
    rc, out, err = await run([binary] + args + [endpoint] + oids, timeout=timeout)
    text = (out or "").strip()
    parsed = _parse_cli(text)
    if parsed:
        return parsed, ""
    message = ((err or "").strip() or text or f"{binary} exit {rc}")
    return {}, message


def _cli_bulk_args(node: dict, reps: int) -> list[str]:
    """Table-read binary and flags for the node's SNMP version.

    v1 has no GETBULK PDU, so it advances one row per column with snmpgetnext —
    the same bounded sweep the pysnmp v1 path uses. Using snmpget there would
    return nothing at all and the reading would silently lose every table.
    """
    if credentials(node)["version"] == "1":
        return ["snmpgetnext"]
    return ["snmpbulkget", "-Cn0", f"-Cr{reps}"]


async def _cli_get(oids: list[str], node: dict, timeout: float) -> dict[str, str]:
    host, port = snmp_target(node)
    parsed, message = await _cli_request("snmpget", _cli_base_args(node),
                                         f"{host}:{port}", oids, timeout)
    if not parsed:
        raise SnmpError(_describe_error(message))
    return parsed


async def _cli_bulk(columns: list[str], node: dict, timeout: float,
                    reps: int) -> tuple[dict[str, list[tuple[str, str]]], bool]:
    """Bulk (or getnext) table read in bounded rounds, mirroring the pysnmp path.

    snmpwalk is deliberately not used: an uncapped walk of a 200-port switch is
    as many PDU round trips as the device has rows, which owns the tick.
    """
    host, port = snmp_target(node)
    binary, *bulk_flags = _cli_bulk_args(node, reps)
    args = _cli_base_args(node) + bulk_flags
    v1 = binary == "snmpgetnext"
    rounds = MAX_NEXT_ROUNDS if v1 else MAX_BULK_ROUNDS
    rows: dict[str, list[tuple[str, str]]] = {}
    cursors = list(columns)
    truncated = False
    for _round in range(rounds):
        if not cursors:
            break
        parsed, message = await _cli_request(binary, args, f"{host}:{port}",
                                             cursors, timeout)
        if not parsed:
            if rows:
                break
            raise SnmpError(_describe_error(message))
        cursors = []
        for oid, value in parsed.items():
            column = _column_of(oid)
            if not column:
                continue
            rows.setdefault(column, []).append((oid, value))
        # Each column advances from its own last row.
        for column, found in list(((c, [r for r in rows[c] if r[0].startswith(c + ".")])
                                   for c in rows)):
            if len(found) >= MAX_ROWS:
                truncated = True
            elif found:
                cursors.append(found[-1][0])
    for column in rows:
        rows[column] = sorted(rows[column], key=lambda pair: pair[0])[:MAX_ROWS]
    return rows, truncated


# --------------------------------------------------------------------------- #
# turning varbinds into a reading
# --------------------------------------------------------------------------- #
def _num(text) -> float | None:
    if isinstance(text, (int, float)) and not isinstance(text, bool):
        return float(text)
    if text is None:
        return None
    match = re.search(r"-?\d+(?:\.\d+)?", str(text).replace(",", ""))
    if not match:
        return None
    try:
        return float(match.group(0))
    except ValueError:
        return None


def _by_index(rows: list[tuple[str, str]], base: str) -> dict[str, str]:
    return {oid[len(base) + 1:]: value for oid, value in rows if oid.startswith(base + ".")}


def _scalars(reads: dict[str, str]) -> dict:
    out: dict = {}
    for name, oid in list(CORE_OIDS.items()) + list(HOST_OIDS.items()):
        if oid not in reads:
            continue
        value = reads[oid]
        if name in ("sysDescr", "sysName", "sysLocation"):
            out[name] = str(value)[:200]
        else:
            out[name] = _num(value)
    # Timeticks are hundredths of a second.
    for key in ("sysUpTime", "hrSystemUptime"):
        ticks = out.get(key)
        if ticks is not None:
            out[f"{key}_seconds"] = round(ticks / 100.0, 1)
    return out


def _storage(walk: dict[str, list[tuple[str, str]]]) -> list[dict]:
    types = _by_index(walk.get(STORAGE_TYPE, []), STORAGE_TYPE)
    descrs = _by_index(walk.get(STORAGE_DESCR, []), STORAGE_DESCR)
    allocs = _by_index(walk.get(STORAGE_ALLOC, []), STORAGE_ALLOC)
    sizes = _by_index(walk.get(STORAGE_SIZE, []), STORAGE_SIZE)
    useds = _by_index(walk.get(STORAGE_USED, []), STORAGE_USED)
    rows: list[dict] = []
    for idx in sorted(types, key=lambda i: int(i) if i.isdigit() else 0):
        # An OID-typed value keeps a leading dot from the CLI but not from
        # pysnmp, so normalise before looking the kind up.
        kind = HR_STORAGE_TYPES.get(types[idx].lstrip("."), types[idx].lstrip("."))
        size, used = _num(sizes.get(idx)), _num(useds.get(idx))
        alloc = _num(allocs.get(idx)) or 1.0
        if not size or size <= 0:
            continue
        used_bytes = used * alloc if used is not None else None
        rows.append({
            "index": idx,
            "kind": kind,
            "description": str(descrs.get(idx, ""))[:80],
            "total_bytes": int(size * alloc),
            "used_bytes": int(used_bytes) if used_bytes is not None else None,
            "percent": round((used or 0.0) / size * 100.0, 1),
        })
    return rows[:MAX_TABLE_ROWS]


def _processors(walk: dict[str, list[tuple[str, str]]]) -> dict:
    loads = [v for v in (_num(value) for _oid, value in walk.get(PROCESSOR_LOAD, []))
             if v is not None]
    if not loads:
        return {}
    return {
        "count": len(loads),
        "percent_avg": round(sum(loads) / len(loads), 1),
        "percent_max": round(max(loads), 1),
        "per_core": [round(v, 1) for v in loads[:16]],
    }


def _interfaces(walk: dict[str, list[tuple[str, str]]]) -> list[dict]:
    descrs = _by_index(walk.get(IF_DESCR, []), IF_DESCR)
    opers = _by_index(walk.get(IF_OPER, []), IF_OPER)
    ins = _by_index(walk.get(IF_HC_IN, []), IF_HC_IN)
    outs = _by_index(walk.get(IF_HC_OUT, []), IF_HC_OUT)
    rows: list[dict] = []
    for idx in sorted(set(descrs) | set(opers), key=lambda i: int(i) if i.isdigit() else 0):
        raw = _num(opers.get(idx))
        rows.append({
            "index": idx,
            "name": str(descrs.get(idx, f"if{idx}"))[:40],
            "oper_status": IF_OPER_STATUS.get(int(raw or 0), str(opers.get(idx, "unknown"))),
            "in_octets": _num(ins.get(idx)),
            "out_octets": _num(outs.get(idx)),
        })
    return rows[:MAX_TABLE_ROWS]


def _temperatures(walk: dict[str, list[tuple[str, str]]]) -> list[dict]:
    devices = _by_index(walk.get(LM_TEMP_DEVICE, []), LM_TEMP_DEVICE)
    values = _by_index(walk.get(LM_TEMP_VALUE, []), LM_TEMP_VALUE)
    rows: list[dict] = []
    for idx in sorted(devices, key=lambda i: int(i) if i.isdigit() else 0):
        milli = _num(values.get(idx))
        if milli is None:
            continue
        # lmSensors reports millidegrees; the cards work in C like every other
        # temperature source here.
        rows.append({"label": str(devices[idx])[:40], "temp_c": round(milli / 1000.0, 2)})
    return rows[:MAX_TABLE_ROWS]


def coverage_of(data: dict) -> dict:
    """What this check level knows — and the gaps that come with choosing it."""
    storage = data.get("storage") or []
    return {
        "identity": bool(data.get("sysDescr") or data.get("sysName")),
        "uptime": data.get("sysUpTime_seconds") is not None,
        "cpu": bool(data.get("processors")),
        "load": data.get("load_1m") is not None,
        "memory": bool(data.get("memory")) or data.get("memTotal_kb") is not None,
        "disk": any(s["kind"] == "disk" for s in storage),
        "interfaces": bool(data.get("interfaces")),
        "temperature": bool(data.get("temperatures")),
        # Not obtainable over SNMP at this OID budget:
        "per_process": False,
        "gpu": False,
        "bmc_sensors": False,
        "containers": False,
    }


def _remaining(deadline: float) -> float:
    """Seconds left in the poll budget, floored so a request is never 0 s."""
    return max(0.05, deadline - time.perf_counter())


async def _poll(node: dict, budget: float) -> tuple[dict, float]:
    """Read the bounded OID set under one deadline.

    Two round trips: one GET for the scalars, one bulk read for every table
    column. The deadline is enforced per request as well as around the whole
    poll, so a device that answers the GET and then goes silent still costs
    the budget and no more.
    """
    started = time.perf_counter()
    deadline = started + budget
    backend = backend_name()
    version = version_of(node)
    scalars = list(CORE_OIDS.values())
    if version != "1":
        scalars += list(HOST_OIDS.values())
    errors: list[str] = []

    if backend == "pysnmp":
        reads = await _pysnmp_get(scalars, node, _remaining(deadline))
    else:
        reads = await _cli_get(scalars, node, _remaining(deadline))

    walk: dict[str, list[tuple[str, str]]] = {}
    truncated = False
    if time.perf_counter() < deadline:
        try:
            if backend == "pysnmp":
                if version == "1":
                    walk, truncated = await _pysnmp_next_sweep(_ALL_COLUMNS, node,
                                                               _remaining(deadline))
                else:
                    walk, truncated = await _pysnmp_bulk(_ALL_COLUMNS, node,
                                                         _remaining(deadline),
                                                         SNMP_BULK_REPETITIONS)
            else:
                walk, truncated = await _cli_bulk(_ALL_COLUMNS, node, _remaining(deadline),
                                                  SNMP_BULK_REPETITIONS)
        except SnmpError as exc:
            # The scalars already told us whether the device answers; a table
            # read that fails is a gap in what this device exposes, not proof
            # it is down. Record it and keep the scalars.
            errors.append(f"table read: {exc}")
    else:
        errors.append("table read: poll budget reached, skipped")

    data = _scalars(reads)
    data["storage"] = _storage(walk)
    data["processors"] = _processors(walk)
    data["interfaces"] = _interfaces(walk)
    data["temperatures"] = _temperatures(walk)
    ram = [row for row in data["storage"] if row["kind"] == "ram"]
    if ram:
        data["memory"] = ram[0]
    swap = [row for row in data["storage"] if row["kind"] == "swap"]
    if swap:
        data["swap"] = swap[0]
    disks = [row for row in data["storage"] if row["kind"] == "disk"]
    if disks:
        data["disks"] = disks
    data["read_columns"] = sorted(_column_name(column) for column in walk)
    data["row_cap"] = MAX_ROWS
    data["rows_truncated"] = truncated
    data["requested_columns"] = len(_ALL_COLUMNS)
    data["table_errors"] = errors[:6]
    return data, round((time.perf_counter() - started) * 1000.0, 1)


def _column_name(oid: str) -> str:
    """Symbolic name for an OID column, so the payload can say what it read."""
    for name, value in list(WALK_LABELS.items()):
        if value == oid:
            return name
    return oid


def _payload(node: dict, state: PollState, now: float) -> dict:
    host, port = snmp_target(node)
    data = dict(state.data)
    data.update({
        "host": host,
        "port": port,
        "version": version_of(node),
        "backend": backend_name(),
        "up": state.last_attempt_ok,
        "rtt_ms": state.rtt_ms,
        "last_ok_at": round(state.last_ok_at, 3) if state.last_ok_at else None,
        "last_seen_age_seconds": (round(now - state.last_ok_at, 1)
                                  if state.last_ok_at else None),
        "attempts": state.attempts,
        "successes": state.successes,
        "failures": state.attempts - state.successes,
        "backoff_seconds": round(state.window, 1) if state.window else 0,
        "coverage": state.coverage,
        "oid_count": (len(CORE_OIDS) if version_of(node) == "1"
                      else len(CORE_OIDS) + len(HOST_OIDS)),
    })
    return data


def _result(node: dict, state: PollState, now: float, message: str, status: str,
            reason: str | None, attempted: list[str]) -> CollectorResult:
    host, port = snmp_target(node)
    return CollectorResult(status, f"snmp:{host}:{port}:v{version_of(node)}",
                           message, _payload(node, state, now), attempted, reason)


def _note_reachability(node: dict, up: bool, rtt_ms: float | None, error: str,
                       now: float) -> None:
    host, port = snmp_target(node)
    reachability.record(up=up, host=host, port=port, rtt_ms=rtt_ms, error=error,
                        method="udp", now=now)


async def collect_snmp(node: dict, now: float | None = None) -> CollectorResult:
    """One bounded, read-only SNMP poll for one node."""
    now = time.time() if now is None else now
    gap = config_gap(node)
    if gap:
        return CollectorResult(UNAVAILABLE, "none", gap,
                               {"host": snmp_target(node)[0], "port": snmp_target(node)[1],
                                "up": False, "version": version_of(node),
                                "backend": backend_name(), "coverage": {}},
                               [], NOT_CONFIGURED)

    if backend_name() == "none":
        return CollectorResult(
            UNAVAILABLE, "snmp",
            "no SNMP client here — install pysnmp (backend/requirements.txt) or "
            "snmp (net-snmp CLI); no device was contacted",
            {"host": snmp_target(node)[0], "port": snmp_target(node)[1], "up": False,
             "version": version_of(node), "backend": "none", "coverage": {}},
            ["pysnmp", "snmpget", "snmpwalk"], TOOL_MISSING)

    state = _state(node)
    if state.resume_at > now:
        remaining = int(state.resume_at - now) + 1
        _note_reachability(node, False, None, f"poll paused: {state.last_error}", now)
        return _result(node, state, now,
                       f"SNMP device unreachable ({state.last_error}); "
                       f"next poll in ~{remaining}s",
                       UNAVAILABLE, ENDPOINT_UNREACHABLE, [f"{state.key} (paused)"])

    error = ""
    data: dict = {}
    rtt: float | None = None
    try:
        # Outer wait_for is the real guarantee: pysnmp's own timeout covers one
        # request, and a poll runs several, so the poll as a whole is capped.
        data, rtt = await asyncio.wait_for(_poll(node, SNMP_POLL_BUDGET_SECONDS),
                                           timeout=SNMP_POLL_BUDGET_SECONDS + 0.2)
    except asyncio.TimeoutError:
        error = (f"SNMP poll of {state.key} exceeded its "
                 f"{SNMP_POLL_BUDGET_SECONDS:g}s budget")
    except SnmpError as exc:
        error = str(exc)
    except ImportError as exc:
        state.window = 0.0
        state.resume_at = now + SNMP_RETRY_SECONDS
        state.last_error = f"SNMP client unavailable: {exc}"
        return _result(node, state, now, state.last_error, UNAVAILABLE, TOOL_MISSING,
                       ["pysnmp", "snmpget"])
    except Exception as exc:  # noqa: BLE001 - a broken agent must not wedge the tick
        error = f"{exc.__class__.__name__}: {exc}"

    state.attempts += 1
    readable = bool(data) and (data.get("sysDescr") or data.get("sysName")
                              or data.get("storage") or data.get("processors")
                              or data.get("interfaces"))
    if readable:
        state.successes += 1
        state.last_ok_at = now
        state.last_attempt_ok = True
        state.rtt_ms = rtt
        state.data = data
        state.coverage = coverage_of(data)
        state.window = 0.0
        state.resume_at = 0.0
        state.last_error = ""
        _note_reachability(node, True, rtt, "", now)
        gaps = [name for name, present in state.coverage.items() if not present]
        return _result(
            node, state, now,
            f"read {len(data.get('read_columns') or [])} MIB columns; "
            f"not reported: {', '.join(gaps) or 'nothing'}",
            OK, None,
            [f"GET {len(CORE_OIDS) + len(HOST_OIDS)} scalars",
             f"GETNEXT {len(WALKS['storage']) + len(WALKS['processors']) + len(WALKS['interfaces']) + len(WALKS['temperatures'])} columns"])

    state.last_attempt_ok = False
    state.last_error = (error or "agent answered but returned no readable varbinds")[:200]
    state.window = next_window(state.window)
    state.resume_at = now + state.window
    _note_reachability(node, False, None, state.last_error, now)
    return _result(node, state, now,
                   f"SNMP device unreachable ({state.last_error}); "
                   f"next poll in ~{int(state.window)}s",
                   UNAVAILABLE, ENDPOINT_UNREACHABLE, [f"GET {state.key}"])


def tier_message(node: dict) -> str:
    """Why the hardware sections of an SNMP node are blank at this check level."""
    return ("snmp mode reads this device's MIBs: the numbers it knows live in the "
            "snmp section, and per-sensor hardware, GPUs, BMC/IPMI and Incus are "
            "not obtainable at this level. Run host-agent.py (agent_push/"
            "agent_poll), SSH, or the TLS host-bridge for those.")


async def collect_snmp_snapshot(node: dict, now: float | None = None) -> dict:
    """A full snapshot for one snmp-mode node: snmp + reachability + honest gaps.

    The reachability section is built from what the SNMP poll already measured,
    so an SNMP node is not dialled twice per tick.
    """
    now = time.time() if now is None else now
    started = time.perf_counter()
    snmp_payload = (await collect_snmp(node, now)).as_dict()
    host, port = snmp_target(node)
    gap = config_gap(node)
    reason = NOT_CONFIGURED if gap else (
        ENDPOINT_UNREACHABLE if snmp_payload.get("status") != OK else NOT_CONFIGURED)
    return {
        "node_id": node.get("id"),
        "ts": now,
        "duration_ms": round((time.perf_counter() - started) * 1000.0, 1),
        "collected_by": f"snmp:{state_key(node)}",
        "mode": "snmp",
        "sections": {
            SNMP_SECTION: snmp_payload,
            reachability.REACHABILITY_SECTION: reachability.recorded_section(host, port, now),
            **reachability.gap_sections(
                reason, gap or tier_message(node), "snmp"),
        },
    }



def register_command(origin: str, node_id: str, host: str,
                     *, port: int = SNMP_PORT, version: str = "2c",
                     name: str | None = None) -> str:
    """Register a device for read-only MIB polling — configuration only.

    The community string is deliberately not part of this command. It is a
    credential, and putting it in argv (or in a JSON string that the shell then
    expands) is how the credential ends up in `ps`, in shell history, or in a
    runbook. Set it once in + Add Node / BMC, where GET returns "***" and saving
    an unrelated field keeps the stored value.
    """
    return reachability.curl_json(origin, "/api/nodes", {
        "id": node_id,
        "name": name or node_id,
        "host": host,
        "mode": "snmp",
        "snmp_port": int(port),
        "snmp_version": version,
        "enabled": 1,
    })
