"""Incus containers / VMs.

`incus list --format=json` gives the inventory, `incus query /1.0/instances/<n>/state`
gives live CPU-seconds and RSS, and `incus snapshot list` gives snapshot counts.
Inventory-heavy probes (`info`, `snapshot list`) are TTL-cached so the 1.5s hot
loop only pays for them once every few seconds. If Incus is not installed or the
socket is down the card reports `unavailable` with the exact command tried.
"""
from __future__ import annotations

import json
import time

from .shell import ERROR, OK, UNAVAILABLE, CollectorResult, classify_failure, which
from .transport import exec_on, transport_label

# name -> (monotonic, value) for the expensive per-instance probes.
_SLOW: dict[str, tuple[float, dict]] = {}
SLOW_TTL = 20.0


def _safe_json(text: str):
    try:
        return json.loads(text)
    except (ValueError, TypeError):
        return None


def _parse_table(out: str) -> list[dict]:
    rows = []
    for line in out.splitlines():
        cols = line.split()
        if len(cols) >= 2 and cols[0] != "NAME":
            rows.append({"name": cols[0], "status": cols[1], "type": cols[-1]})
    return rows


async def collect_incus(node: dict) -> CollectorResult:
    attempted: list[str] = []
    remote = (node.get("mode") or "local").lower() == "ssh"
    if not remote and not which("incus"):
        return CollectorResult(
            UNAVAILABLE,
            "incus",
            "incus CLI is not installed on this host",
            {"instances": [], "summary": {}},
            ["incus list --format=json"],
        )

    rc, out, err = await exec_on(node, ["incus", "list", "--format=json", "-c", "nptsu46"], 4.0)
    attempted.append("incus list --format=json")
    if rc != 0:
        rc, out, err = await exec_on(node, ["incus", "list", "--format=json"], 4.0)
        attempted.append("incus list --format=json")
    if rc != 0:
        msg = (err or out).strip() or "incus list failed"
        return CollectorResult(
            UNAVAILABLE if classify_failure(msg) == UNAVAILABLE else ERROR,
            "incus",
            msg,
            {"instances": [], "summary": {}},
            attempted,
        )

    rows = _safe_json(out)
    if rows is None:
        # not JSON at all: an older/odd incus that printed a table
        rows = _parse_table(out)
    if not isinstance(rows, list):
        # Valid JSON of the wrong shape (`{"metadata": …}`). Falling back to the
        # table parser here invents an instance named after the JSON fragment,
        # which is exactly the fabricated telemetry this project refuses.
        return CollectorResult(
            ERROR, "incus",
            "incus list returned JSON that is not an instance array",
            {"instances": [], "summary": {}}, attempted,
        )

    node_key = str(node.get("id") or node.get("host") or "local")
    instances: list[dict] = []

    for row in rows:
        if not isinstance(row, dict):
            continue
        name = row.get("name")
        if not name:
            continue

        ips = {"ipv4": [], "ipv6": []}
        net = row.get("network") or {}
        if isinstance(net, dict):
            for addr in net.get("address", []) or []:
                fam = str(addr.get("family", ""))
                value = addr.get("address")
                if not value:
                    continue
                if fam in ("4", "inet"):
                    ips["ipv4"].append(value)
                elif fam in ("6", "inet6"):
                    ips["ipv6"].append(value)
        for extra in row.get("ipv4", []) or []:
            if isinstance(extra, str):
                ips["ipv4"].append(extra)
        for extra in row.get("ipv6", []) or []:
            if isinstance(extra, str):
                ips["ipv6"].append(extra)

        inst = {
            "name": name,
            "status": str(row.get("status") or "UNKNOWN").upper(),
            "type": str(row.get("type") or "container").lower(),
            "project": row.get("project") or "default",
            "architecture": row.get("architecture"),
            "created_at": row.get("created_at") or row.get("created") or "",
            "state": row.get("state"),
            "ipv4": sorted(set(ips["ipv4"])),
            "ipv6": sorted(set(ips["ipv6"])),
            "memory_usage_bytes": None,
            "cpu_seconds": None,
            "disk_read_bytes": None,
            "disk_write_bytes": None,
            "network_rx_bytes": None,
            "network_tx_bytes": None,
            "snapshots": 0,
            "snapshot_names": [],
            "profiles": row.get("profiles") or [],
            "limits_memory": None,
            "limits_cpu": None,
            "image": None,
            "gpu_devices": [],
        }

        # ---- live state (cheap, every tick) ----
        state_cmd = ["incus", "query", f"/1.0/instances/{name}/state"]
        rc2, out2, _ = await exec_on(node, state_cmd, 4.0)
        attempted.append(" ".join(state_cmd))
        state = _safe_json(out2) if rc2 == 0 else None
        if isinstance(state, dict):
            cpu = state.get("cpu") or {}
            mem = state.get("memory") or {}
            disk = state.get("disk") or {}
            nstat = state.get("network") or {}
            inst["cpu_seconds"] = cpu.get("usage")
            inst["memory_usage_bytes"] = mem.get("usage")
            inst["disk_read_bytes"] = disk.get("read_bytes")
            inst["disk_write_bytes"] = disk.get("write_bytes")
            inst["network_rx_bytes"] = nstat.get("rx_bytes")
            inst["network_tx_bytes"] = nstat.get("tx_bytes")
            if inst["status"] == "UNKNOWN":
                inst["status"] = "RUNNING" if state.get("status") == "Running" else "STOPPED"

        # ---- inventory detail (TTL-cached) ----
        cached = _SLOW.get(f"{node_key}:{name}")
        now = time.monotonic()
        if cached and now - cached[0] < SLOW_TTL:
            slow = cached[1]
        else:
            slow = {}
            rc3, out3, _ = await exec_on(node, ["incus", "snapshot", "list", name, "--format=json"], 3.0)
            attempted.append(f"incus snapshot list {name} --format=json")
            snaps = _safe_json(out3) if rc3 == 0 else None
            if isinstance(snaps, list):
                # an `incus snapshot list` failure is also a JSON array — of error
                # objects. Counting those as snapshots invents data.
                named = [s for s in snaps if isinstance(s, dict) and s.get("name")]
                slow["snapshots"] = len(named)
                slow["snapshot_names"] = [s["name"] for s in named[-5:]]
            rc4, out4, _ = await exec_on(node, ["incus", "info", name, "--format=json"], 3.0)
            attempted.append(f"incus info {name} --format=json")
            info = _safe_json(out4) if rc4 == 0 else None
            if isinstance(info, dict):
                config = info.get("config") or {}
                slow["limits_memory"] = config.get("limits.memory")
                slow["limits_cpu"] = config.get("limits.cpu")
                image = info.get("image") or {}
                aliases = image.get("aliases") or []
                slow["image"] = image.get("fingerprint") or (aliases[0].get("name") if aliases else None)
                devices = info.get("devices") or {}
                slow["gpu_devices"] = [
                    dev_name
                    for dev_name, spec in devices.items()
                    if str(spec.get("type")) in ("gpu", "usb", "infiniband")
                ]
            _SLOW[f"{node_key}:{name}"] = (now, slow)

        inst.update({k: v for k, v in slow.items() if v not in (None, [], {})})
        instances.append(inst)

    running = [i for i in instances if i["status"] == "RUNNING"]
    summary = {
        "total": len(instances),
        "running": len(running),
        "stopped": len(instances) - len(running),
        "memory_bytes": sum(i["memory_usage_bytes"] or 0 for i in running),
        "snapshots": sum(i["snapshots"] or 0 for i in instances),
        "containers": sum(1 for i in instances if i["type"] == "container"),
        "virtual_machines": sum(1 for i in instances if i["type"] == "virtual-machine"),
    }

    return CollectorResult(
        OK,
        "incus list --format=json",
        "",
        {"instances": instances, "summary": summary, "transport": transport_label(node)},
        attempted,
    )


async def incus_action(node: dict, name: str, action: str) -> tuple[bool, str]:
    """Start / Stop / Restart / Poweroff an instance. Returns (ok, output)."""
    cmd_map = {
        "start": ["incus", "start", name],
        "stop": ["incus", "stop", name],
        "restart": ["incus", "restart", name],
        "poweroff": ["incus", "stop", "--force", name],
        "freeze": ["incus", "freeze", name],
        "unfreeze": ["incus", "unfreeze", name],
        "snapshot": ["incus", "snapshot", name],
    }
    if action not in cmd_map:
        return False, f"unsupported action '{action}'"
    timeout = 8.0 if action in ("stop", "restart") else 20.0
    rc, out, err = await exec_on(node, cmd_map[action], timeout)
    ok = rc == 0
    return ok, (out or err).strip() or f"{cmd_map[action][0]} {action} rc={rc}"
