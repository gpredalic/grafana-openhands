"""systemd services + live logs.

Primary path is real systemd:
  systemctl list-units --type=service --all --output=json
  systemctl show <units> -p ActiveState,SubState,MainPID,MemoryCurrent,NRestarts,...
  journalctl -u <unit> -n <N> / journalctl -f -u <unit> for the live drawer

When systemd is not PID 1 (build containers, WSL, some VMs) the collector says so
and falls back to the live process table so the card still shows real data, never
invented unit states.
"""
from __future__ import annotations

import json
import os
import re

import psutil

from .shell import (
    ERROR,
    OK,
    TOOL_MISSING,
    UNAVAILABLE,
    CollectorResult,
    classify_failure,
    read_file,
    which,
)
from .transport import exec_on, transport_label

UNIT_PROPS = [
    "Id", "ActiveState", "SubState", "UnitFileState", "MainPID", "MemoryCurrent",
    "NRestarts", "Description", "ExecMainStartTimestamp", "LoadState", "FragmentPath",
]
UNIT_RE = re.compile(r"^[A-Za-z0-9@._:\\\-]+\.service$")

# `systemctl list-units --output=json` is a *table* dump, not a documented API, and
# its shape has already changed once: systemd >= 254 prints an ARRAY of row objects
# keyed by the mangled table headers (see table_to_json_regular in
# src/shared/format-table.c), while some builds wrap them in {"units": […]}. The
# collector used to assume the second shape and call .get() on the first, which is
# the crash that turned the Blackwell services card into
# `error (AttributeError: 'list' object has no attribute 'get')`.
# mangled table header -> the key _normalise_unit reads
SHORT_HEADER = {"unit": "id", "load": "load_state", "active": "active_state",
                "sub": "sub_state", "description": "description", "job": "job_type"}


def _systemd_available(node: dict) -> bool:
    return (node.get("mode") or "local") == "ssh" or which("systemctl") is not None


def _unit_rows(payload) -> list[dict]:
    """Rows from any `systemctl list-units --output=json` shape, normalised to the
    long key names _normalise_unit expects. Never raises on unexpected JSON."""
    if isinstance(payload, dict):
        inner = payload.get("units")
        rows = inner if isinstance(inner, list) else []
    elif isinstance(payload, list):
        rows = payload
    else:
        return []
    return [_normalise_row(row) for row in rows if isinstance(row, dict)]


def _normalise_row(row: dict) -> dict:
    """Map one JSON row onto long header names, tolerating both header styles.

    Short (mangled) headers come from `list-units`, long property names from a
    {"units": […]} dump; a row may also carry the glyph column as "".
    """
    out: dict = {}
    for key, value in row.items():
        name = SHORT_HEADER.get(str(key))
        if name:
            out[name] = value
            continue
        # an un-mangled header (some builds keep the original column titles)
        lowered = str(key).lower().replace(" ", "_")
        if lowered in ("id", "unit"):
            out["id"] = value
        elif lowered in ("load_state", "loadstate", "load"):
            out["load_state"] = value
        elif lowered in ("active_state", "activestate", "active"):
            out["active_state"] = value
        elif lowered in ("sub_state", "substate", "sub"):
            out["sub_state"] = value
        elif lowered in ("description",):
            out["description"] = value
        elif lowered in ("unit_file_state", "unitfilestate"):
            out["unit_file_state"] = value
        elif lowered in ("main_pid", "mainpid"):
            out["main_pid"] = value
        elif lowered in ("memory_current", "memorycurrent", "memory_bytes"):
            out["memory_current"] = value
        elif lowered in ("n_restarts", "nrestarts"):
            out["n_restarts"] = value
        elif lowered in ("exec_main_start_timestamp", "execmainstarttimestamp"):
            out["started_at"] = value
    return out


def _parse_unit_table(out: str) -> list[dict]:
    units = []
    for line in out.splitlines():
        cols = line.split(None, 4)
        if len(cols) < 4 or cols[0] == "UNIT":
            continue
        name = cols[0].strip()
        if not UNIT_RE.match(name):
            continue
        units.append(
            {
                "id": name,
                "load_state": cols[1],
                "active_state": cols[2],
                "sub_state": cols[3],
                "description": (cols[4] if len(cols) > 4 else "").strip(),
            }
        )
    return units


async def _props_for(node: dict, ids: list[str]) -> dict[str, dict]:
    if not ids:
        return {}
    cmd = ["systemctl", "show", "--no-pager", "--property=" + ",".join(UNIT_PROPS), *ids]
    rc, out, _ = await exec_on(node, cmd, 5.0)
    if rc != 0:
        return {}
    props: dict[str, dict] = {}
    current = None
    for line in out.splitlines():
        if "=" not in line:
            current = line.strip()
            props.setdefault(current, {})
            continue
        key, value = line.split("=", 1)
        owner = current
        if owner:
            props.setdefault(owner, {})[key] = value
    return props


async def collect_services(node: dict, pinned: list[str]) -> CollectorResult:
    attempted: list[str] = []
    pinned = list(dict.fromkeys(pinned or []))

    if _systemd_available(node):
        attempted.append("systemctl list-units --type=service --all --output=json")
        rc, out, err = await exec_on(
            node,
            ["systemctl", "list-units", "--type=service", "--all", "--output=json", "--no-legend"],
            5.0,
        )
        if rc == 0 and out.strip():
            try:
                payload = json.loads(out)
            except ValueError:
                payload = None
            units = _unit_rows(payload)
            if units:
                # `list-units` JSON has no MemoryCurrent/MainPID, and the pinned
                # services are the ones the drawer and the service.*.mem_bytes
                # series care about, so spend one extra `systemctl show` on them.
                pinned_ids = [u["id"] for u in units
                              if u.get("id") and any(u["id"] == p or u["id"].startswith(p)
                                                     for p in pinned)]
                if pinned_ids:
                    props = await _props_for(node, pinned_ids[:24])
                    for u in units:
                        extra = props.get(u.get("id"))
                        if extra:
                            u.update(extra)
                services = [_normalise_unit(u, pinned) for u in units]
                return _finish(node, services, "systemd", attempted, "")
            # JSON parsed but yielded nothing usable: the shape is not one we know,
            # so fall through to the table parse rather than reporting an empty
            # fleet as if it were true.
            attempted.append("systemctl list-units --type=service --all (table)")
            rc2, out2, err2 = await exec_on(
                node, ["systemctl", "list-units", "--type=service", "--all", "--no-pager"], 5.0
            )
            if rc2 == 0:
                rows = _parse_unit_table(out2)
                if rows:
                    services = [_normalise_unit(u, pinned) for u in rows]
                    return _finish(node, services, "systemd", attempted, "")
                # Neither the JSON nor the table parse produced a single unit.
                # `systemctl` said it listed fine, so this is an output we cannot
                # read — say so instead of showing "0 services" as a healthy fleet.
                return CollectorResult(
                    ERROR, "systemctl",
                    "systemctl produced no parsable units "
                    f"(json: {out[:60]!r}); the services card is not trustworthy",
                    {"services": [], "mode": "systemd"}, attempted,
                )
            return CollectorResult(
                classify_failure(err2 or err),
                "systemctl",
                (err2 or err).strip() or "systemctl returned no units",
                {"services": [], "mode": "systemd"},
                attempted,
            )

        msg = (err or "systemctl unavailable").strip()
        if classify_failure(msg) != UNAVAILABLE:
            return CollectorResult(ERROR, "systemctl", msg, {"services": [], "mode": "systemd"}, attempted)

    # ---- fallback: live process table (no systemd as PID 1) --------------
    # The process table is read from *this* machine (psutil), so for an ssh node
    # it would publish the collector's processes as the remote host's services.
    # `_ssh_gate` only covers a dead endpoint; this covers a live one whose
    # remote systemctl does not work.
    if (node.get("mode") or "local").lower() == "ssh":
        return CollectorResult(
            UNAVAILABLE, "systemctl",
            "systemctl did not work on the ssh host and the process-table fallback "
            "can only read this machine — refusing to show local processes as remote "
            "services (run host-agent.py on that host instead)",
            {"services": [], "mode": "none"},
            attempted + ["psutil process table (refused: ssh node)"],
            TOOL_MISSING,
        )
    attempted.append("psutil process table (systemd fallback)")
    services = _services_from_processes(pinned)
    note = "systemd is not PID 1 on this host — showing the live process table instead"
    return _finish(node, services, "process", attempted, note)


def _normalise_unit(unit: dict, pinned: list[str]) -> dict:
    unit_id = unit.get("id") or unit.get("unit") or ""
    active = (unit.get("active_state") or unit.get("ActiveState") or "unknown").lower()
    sub = (unit.get("sub_state") or unit.get("SubState") or "unknown").lower()
    mem = unit.get("memory_current") or unit.get("MemoryCurrent") or ""
    mem_bytes = _mem_bytes(mem)
    return {
        "id": unit_id,
        "name": unit_id.removesuffix(".service") if unit_id.endswith(".service") else unit_id,
        "load_state": unit.get("load_state") or unit.get("LoadState"),
        "active_state": active,
        "sub_state": sub,
        "unit_file_state": unit.get("unit_file_state") or unit.get("UnitFileState"),
        "description": unit.get("description") or unit.get("Description") or "",
        "main_pid": _to_int(unit.get("main_pid") or unit.get("MainPID")),
        "memory_bytes": mem_bytes if mem_bytes is not None else _mem_bytes(unit.get("MemoryCurrent")),
        "n_restarts": _to_int(unit.get("n_restarts") or unit.get("NRestarts")),
        "started_at": unit.get("exec_main_start_timestamp") or unit.get("ExecMainStartTimestamp"),
        "pinned": any(unit_id == p or unit_id.startswith(p) for p in pinned),
        "source": "systemd",
    }


def _mem_bytes(value) -> int | None:
    """MemoryCurrent as a byte count, or None when systemd did not report one.

    systemd emits MemoryCurrent unsigned: a unit without cgroup accounting yields
    18446744073709551615 (the u64 wrap of -1), which a bare `>= 0` check accepts
    and would surface as ~1.8e19 bytes. Only 0 <= n < 2**63 is a real measurement;
    0 itself is a real value and stays 0.
    """
    try:
        num = int(value)
    except (TypeError, ValueError):
        return None
    return num if 0 <= num < 2 ** 63 else None


def _to_int(value) -> int | None:
    try:
        out = int(value)
        return out if out >= 0 else None
    except (TypeError, ValueError):
        return None


INTERPRETERS = ("python", "python3", "python3.12", "python3.13", "node", "deno", "bun",
                "bash", "sh", "zsh", "ruby", "perl", "java", "tini", "mainthread", "[idle]")


_NAME_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_.@:\\/-]*$")
# `-c`/`-e` mean the "program" is an inline snippet — keep the interpreter name.
INLINE = ("-c", "-e", "--command", "--eval")


def _matches_pin(label: str, pinned: list[str]) -> bool:
    """`docker` and `docker.service` should both pin a process labelled `docker`."""
    low = label.lower()
    for unit in pinned:
        stem = unit.lower().removesuffix(".service")
        if low == stem or low.startswith(stem) or stem.startswith(low):
            return True
    return False


def _looks_like_name(token: str) -> bool:
    return bool(_NAME_RE.match(token)) and not token.isdigit()


def _friendly_name(comm: str, argv: list[str]) -> str:
    """`python3 -m uvicorn app.main:app` is a uvicorn process — label it as such."""
    name = (comm or "").strip()
    args = [a for a in argv if a]
    if name.lower() in INTERPRETERS and len(args) > 1:
        head = os.path.basename(args[0])
        if head.lower() not in INTERPRETERS:
            return head
        if args[1] in INLINE:
            return name
        for idx, token in enumerate(args[1:], start=1):
            if token in ("-m", "--module") and idx + 1 < len(args):
                module = os.path.basename(args[idx + 1]).split(".")[0]
                if _looks_like_name(module):
                    return module
        for token in args[1:]:
            if token.startswith("-"):
                continue
            candidate = os.path.splitext(os.path.basename(token))[0]
            if candidate and not candidate.isdigit():
                return candidate
    return name or "unknown"


def _services_from_processes(pinned: list[str]) -> list[dict]:
    """Rank real processes; the cgroup path reveals the owning systemd unit."""
    procs: list[dict] = []
    seen: set[str] = set()
    for pid in psutil.pids():
        try:
            p = psutil.Process(pid)
            name = p.name() or ""
            try:
                argv = p.cmdline()
            except psutil.Error:
                argv = []
            cmd = " ".join(argv[:5]) or name
            name = _friendly_name(name, argv)
            cgroup = read_file(f"/proc/{pid}/cgroup") or ""
            match = re.search(r"([A-Za-z0-9@._:\\-]+)\.service", cgroup)
            if match:
                unit = match.group(1) + ".service"
                label = match.group(1)
            else:
                unit = name
                label = name
            if not label or label in ("(idle)",):
                continue
            key = f"{label}:{pid}"
            if key in seen:
                continue
            seen.add(key)
            rss = p.memory_info().rss
            procs.append(
                {
                    "id": unit,
                    "name": label,
                    "active_state": "active",
                    "sub_state": "running",
                    "load_state": "loaded",
                    "description": cmd[:140],
                    "main_pid": pid,
                    "memory_bytes": rss,
                    "cpu_percent": round(p.cpu_percent(interval=None), 1),
                    "unit_file_state": None,
                    "n_restarts": None,
                    "started_at": p.create_time(),
                    "pinned": _matches_pin(label, pinned),
                    "source": "process",
                }
            )
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess, OSError):
            continue
    # collapse duplicates that share a unit label, keeping the fattest process
    merged: dict[str, dict] = {}
    for proc in procs:
        prev = merged.get(proc["name"])
        if prev is None or (proc["memory_bytes"] or 0) > (prev["memory_bytes"] or 0):
            merged[proc["name"]] = proc
    ranked = sorted(merged.values(), key=lambda x: (not x["pinned"], -(x["memory_bytes"] or 0)))
    return ranked[:48]


def _finish(node: dict, services: list[dict], mode: str, attempted: list[str], note: str) -> CollectorResult:
    services.sort(key=lambda s: (not s["pinned"], s["id"]))
    active = sum(1 for s in services if s["active_state"] == "active")
    failed = [s["id"] for s in services if s["sub_state"] in ("failed", "dead", "ejected")]
    summary = {
        "total": len(services),
        "active": active,
        "inactive": len(services) - active,
        "failed": len(failed),
        "pinned": [s["id"] for s in services if s["pinned"]],
    }
    return CollectorResult(
        OK,
        "systemctl" if mode == "systemd" else "psutil",
        note,
        {"services": services, "mode": mode, "summary": summary, "transport": transport_label(node)},
        attempted,
    )


async def service_logs(node: dict, unit: str, lines: int = 100) -> CollectorResult:
    """Last *lines* of journal for *unit* (or psutil-derived info in process mode)."""
    attempted: list[str] = []
    unit = unit.strip()
    if not re.fullmatch(r"[A-Za-z0-9@._:\\\-]+", unit):
        return CollectorResult(ERROR, "journalctl", f"invalid unit name: {unit!r}", {}, attempted)
    if not unit.endswith(".service"):
        unit = f"{unit}.service"

    if which("journalctl") or (node.get("mode") or "local") == "ssh":
        cmd = ["journalctl", "-u", unit, f"-n", str(max(1, min(int(lines), 1000))), "--no-pager", "-o", "short-iso"]
        attempted.append(" ".join(cmd))
        rc, out, err = await exec_on(node, cmd, 6.0)
        if rc == 0 and out.strip():
            entries = _parse_journal(out)
            return CollectorResult(OK, "journalctl", "", {"unit": unit, "entries": entries, "mode": "journal"}, attempted)
        msg = (err or out or "journalctl returned nothing").strip()
        if classify_failure(msg) != UNAVAILABLE:
            return CollectorResult(classify_failure(msg), "journalctl", msg, {"unit": unit, "entries": []}, attempted)
        attempted.append("journalctl unavailable")

    # process mode: reconstruct what we can from the live process table
    attempted.append("psutil log context (no journald)")
    needle = unit.removesuffix(".service") if unit.endswith(".service") else unit
    entries = []
    for pid in psutil.pids():
        try:
            p = psutil.Process(pid)
        except psutil.Error:
            continue
        if needle.lower() not in (p.name() or "").lower():
            continue
        try:
            open_files = [str(f.path) for f in p.open_files()[:12]]
        except (psutil.AccessDenied, OSError):
            open_files = []
        entries.append(
            {
                "ts": p.create_time(),
                "level": "info",
                "message": f"pid={pid} exe={p.exe()} rss={p.memory_info().rss} files={open_files}",
            }
        )
    if entries:
        return CollectorResult(
            OK,
            "psutil",
            "journald socket not reachable in this environment — showing live process context",
            {"unit": unit, "entries": entries, "mode": "process"},
            attempted,
        )
    return CollectorResult(
        UNAVAILABLE,
        "journalctl",
        "no journald on this host and no matching process found",
        {"unit": unit, "entries": [], "mode": "none"},
        attempted,
    )


LOG_LINE_RE = re.compile(
    r"^(?P<ts>\S+ \S+)\s+(?P<host>\S+)\s+(?P<unit>[^\[\s:]+):\s*(?P<msg>.*)$"
)


def _parse_journal(out: str) -> list[dict]:
    entries = []
    for raw in out.splitlines():
        line = raw.rstrip()
        if not line:
            continue
        m = LOG_LINE_RE.match(line)
        if m:
            msg = m.group("msg")
            level = "error" if re.search(r"\b(error|fail|denied|panic|fatal)\b", msg, re.I) else (
                "warn" if re.search(r"\b(warn|deprecat)\b", msg, re.I) else "info"
            )
            entries.append({"ts": m.group("ts"), "host": m.group("host"), "unit": m.group("unit"),
                            "level": level, "message": msg})
        else:
            entries.append({"ts": "", "host": "", "unit": "", "level": "info", "message": line})
    return entries[-1000:]
