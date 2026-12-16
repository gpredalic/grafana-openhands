"""System / host overview: identity, uptime, CPU, memory, disks and ZFS pools.

psutil covers the CPU + memory basics, but the panel also shells out to the real
host tools (`uptime`, `zpool`, `zfs`, `/proc`) so the numbers shown are the same
ones an operator would read from a terminal.
"""
from __future__ import annotations

import os
import platform
import re
import socket
import time

import psutil

from .shell import (
    ERROR,
    OK,
    UNAVAILABLE,
    CollectorResult,
    classify_failure,
    read_file,
    which,
)
from .transport import exec_on, transport_label

_DISK_RE = re.compile(r"^(nvme\d+n\d+|sd[a-z]+|md\d+|sd[a-z]\d+|vd[a-z])$")


def _split_kstat(text: str) -> list[dict]:
    """Parse a `/proc/spl/kstat/...` table into {name: value} rows."""
    rows: list[dict] = []
    for line in text.splitlines()[1:]:
        parts = line.split()
        if len(parts) >= 3 and parts[1] in ("4", "8"):
            try:
                rows.append({"name": parts[0], "type": int(parts[1]), "value": int(parts[2])})
            except ValueError:
                continue
    return rows


def _kstat_value(rows: list[dict], name: str) -> int | None:
    for row in rows:
        if row["name"] == name:
            return row["value"]
    return None


def _parse_zpool_h(plain: str, header: str) -> list[dict]:
    keys = header.split()
    out = []
    for line in plain.strip().splitlines():
        if not line.strip():
            continue
        vals = line.split("\t") if "\t" in line else line.split()
        if len(vals) < len(keys):
            vals += [""] * (len(keys) - len(vals))
        out.append(dict(zip(keys, vals)))
    return out


async def collect_system(node: dict) -> CollectorResult:
    attempted = ["psutil", "uname", "zpool", "zfs", "/proc"]
    errors: list[str] = []

    try:
        vm = psutil.virtual_memory()
        sm = psutil.swap_memory()
        boot_ts = psutil.boot_time()
        per_core = psutil.cpu_percent(interval=None, percpu=True)
        cpu_times = psutil.cpu_times_percent(interval=None)
        load = os.getloadavg()
        counters = psutil.cpu_times()
        disk = psutil.disk_io_counters()
        net = psutil.net_io_counters()
    except Exception as exc:
        return CollectorResult(ERROR, "psutil", f"psutil failed: {exc}", attempted=attempted)

    hostname = socket.gethostname() or platform.node()
    uname = platform.uname()

    # ---- per-core + aggregate CPU -----------------------------------------
    cpu_count_logical = psutil.cpu_count(logical=True) or len(per_core)
    cpu_count_physical = psutil.cpu_count(logical=False) or cpu_count_logical
    core_ids = []
    for idx, pct in enumerate(per_core):
        phys = idx % max(cpu_count_physical, 1)
        core_ids.append(
            {
                "id": idx,
                "pkg_core": phys,
                "load": round(float(pct), 1),
                "freq": None,
            }
        )

    cur = read_file("/proc/cpuinfo")
    if cur:
        m = re.search(r"^model name\s*:\s*(.+)$", cur, re.M)
        if m:
            cpu_model = m.group(1).strip()
        else:
            cpu_model = f"{uname.processor} cores"
    else:
        cpu_model = uname.processor or "unknown CPU"

    freq = read_file("/sys/devices/system/cpu/cpu0/cpufreq/scaling_cur_freq")
    if freq and freq.strip().isdigit():
        for core in core_ids:
            core["freq"] = int(freq.strip()) // 1000
    governor = read_file("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor")

    # ---- uptime (real `uptime` when available, else psutil boot_time) -----
    uptime_secs = max(0.0, time.time() - boot_ts)
    uptime_cmd = ["uptime", "-p"] if which("uptime") else None
    uptime_pretty = ""
    if uptime_cmd:
        rc, out, err = await exec_on(node, uptime_cmd, timeout=2.5)
        if rc == 0:
            uptime_pretty = out.strip().replace("up ", "").strip()
        else:
            errors.append(err.strip() or "uptime failed")
    if not uptime_pretty:
        uptime_pretty = _human_uptime(uptime_secs)

    # ---- memory / swap ----------------------------------------------------
    mem = {
        "total": vm.total,
        "used": vm.total - vm.available,
        "available": vm.available,
        "free": vm.free,
        "percent": vm.percent,
        "cached": getattr(vm, "cached", 0) or 0,
        "shared": getattr(vm, "shared", 0) or 0,
        "buffers": getattr(vm, "buffers", 0) or 0,
    }
    swap = {"total": sm.total, "used": sm.used, "free": sm.free, "percent": sm.percent}
    try:
        mem["compressor"] = getattr(sm, "compressor", None)
    except Exception:
        mem["compressor"] = None

    # ---- filesystems / NVME ----------------------------------------------
    skip_fstypes = {"overlay", "squashfs", "tmpfs", "devtmpfs", "autofs", "cgroup2", "proc"}
    skip_mounts = {"/dev", "/proc", "/sys", "/run", "/boot/efi"}
    mounts = []
    for part in psutil.disk_partitions(all=False):
        if part.fstype in skip_fstypes or part.mountpoint in skip_mounts:
            continue
        if not part.device.startswith("/dev/"):
            continue
        try:
            usage = psutil.disk_usage(part.mountpoint)
        except OSError:
            continue
        mounts.append(
            {
                "device": part.device,
                "mountpoint": part.mountpoint,
                "fstype": part.fstype,
                "total": usage.total,
                "used": usage.used,
                "free": usage.free,
                "percent": usage.percent,
            }
        )

    nvme = []
    for entry in sorted(os.listdir("/sys/class/nvme")) if os.path.isdir("/sys/class/nvme") else []:
        base = f"/sys/class/nvme/{entry}"
        model = (read_file(f"{base}/model") or "").strip()
        serial = (read_file(f"{base}/serial") or "").strip()
        fw = (read_file(f"{base}/firmware_rev") or "").strip()
        state = (read_file(f"{base}/state") or "").strip()
        size_bytes = None
        block_dir = os.path.join(base, "block")
        candidates = [f"{block_dir}/{ns}/size" for ns in sorted(os.listdir(block_dir))] if os.path.isdir(block_dir) else []
        # Some drivers expose namespaces directly under the controller dir.
        candidates += [
            os.path.join(base, name, "size")
            for name in sorted(os.listdir(base))
            if re.fullmatch(rf"{re.escape(entry)}n\d+", name)
        ]
        candidates.append(f"/sys/block/{entry}n1/size")
        candidates.append(f"/sys/class/block/{entry}/size")
        for candidate in candidates:
            sectors = read_file(candidate)
            if sectors and sectors.strip().isdigit():
                size_bytes = int(sectors.strip()) * 512
                break
        nvme.append(
            {
                "name": entry,
                "model": model,
                "serial": serial,
                "firmware": fw,
                "state": state,
                "size": size_bytes,
            }
        )

    disks_io = {
        "read_bytes": getattr(disk, "read_bytes", 0) if disk else 0,
        "write_bytes": getattr(disk, "write_bytes", 0) if disk else 0,
        "read_count": getattr(disk, "read_count", 0) if disk else 0,
        "write_count": getattr(disk, "write_count", 0) if disk else 0,
    }
    net_io = {
        "tx_bytes": getattr(net, "bytes_sent", 0) if net else 0,
        "rx_bytes": getattr(net, "bytes_recv", 0) if net else 0,
    }

    zfs = await collect_zfs(node, errors)

    data = {
        "hostname": hostname,
        "kernel": uname.release,
        "os": f"{uname.system} {uname.release}",
        "distro": _distro(),
        "arch": uname.machine,
        "cpu_model": cpu_model,
        "cpu_governor": (governor or "").strip() or None,
        "cpu_count_logical": cpu_count_logical,
        "cpu_count_physical": cpu_count_physical,
        "cpu_load_percent": round(sum(per_core) / max(len(per_core), 1), 1),
        "cpu_breakdown": {
            "user": round(cpu_times.user, 1),
            "system": round(cpu_times.system, 1),
            "iowait": round(getattr(cpu_times, "iowait", 0.0), 1),
            "steal": round(getattr(cpu_times, "steal", 0.0), 1),
            "idle": round(cpu_times.idle, 1),
        },
        "cores": core_ids,
        "loadavg": [round(x, 2) for x in load],
        "uptime_seconds": round(uptime_secs, 1),
        "uptime_pretty": uptime_pretty,
        "boot_time": boot_ts,
        "memory": mem,
        "swap": swap,
        "mounts": mounts,
        "nvme": nvme,
        "disks_io": disks_io,
        "net_io": net_io,
        "process_count": len(psutil.pids()),
        "zfs": zfs,
        "transport": transport_label(node),
    }

    if errors and not data["zfs"].get("pools"):
        return CollectorResult(OK, "psutil+proc", "; ".join(errors[:3]), data, attempted)
    return CollectorResult(OK, "psutil+proc", "; ".join(errors[:2]) if errors else "", data, attempted)


def _bytes(blocks: int) -> str:
    size = float(blocks) * 512
    for unit in ("B", "K", "M", "G", "T", "P"):
        if size < 1024:
            return f"{size:.0f}{unit}"
        size /= 1024
    return f"{size:.1f}E"


def _human_uptime(secs: float) -> str:
    days, rem = divmod(int(secs), 86400)
    hours, rem = divmod(rem, 3600)
    minutes = rem // 60
    parts = []
    if days:
        parts.append(f"{days}d")
    if hours:
        parts.append(f"{hours}h")
    parts.append(f"{minutes}m")
    return " ".join(parts)


def _distro() -> str:
    txt = read_file("/etc/os-release") or ""
    pretty = re.search(r'^PRETTY_NAME="?([^"\n]+)"?', txt, re.M)
    return pretty.group(1) if pretty else platform.system()


# ---------------------------------------------------------------------------
# ZFS
# ---------------------------------------------------------------------------
async def collect_zfs(node: dict, errors: list[str]) -> dict:
    """`zpool list` first, /proc/spl/kstat/zfs as the always-available fallback."""
    result = {"pools": [], "arc": {}, "datasets": [], "source": ""}

    zpool_keys = ["name", "health", "size", "alloc", "free", "cap", "frag", "errors"]
    if which("zpool"):
        rc, plain, err = await exec_on(
            node, ["zpool", "list", "-H", "-o", ",".join(zpool_keys)], 3.0
        )
        if rc == 0 and plain.strip():
            result["pools"].extend(_parse_zpool_h(plain, " ".join(zpool_keys)))
            result["source"] = "zpool list -H"
        elif rc != 0:
            errors.append(err.strip() or "zpool list failed")
        rc_u, plain_u, _ = await exec_on(node, ["zpool", "status", "-x"], 3.0)
        if rc_u == 0 and plain_u.strip():
            result["last_error"] = plain_u.strip()

    # Fallback / supplement: kernel kstat is readable even without userland tools.
    kstat_root = "/proc/spl/kstat/zfs"
    if os.path.isdir(kstat_root):
        pools_on_disk = sorted(
            d for d in os.listdir(kstat_root)
            if os.path.isdir(os.path.join(kstat_root, d)) and d not in ("dbufs", "")
        )
        known = {p.get("name") for p in result["pools"]}
        for pool in pools_on_disk:
            state = (read_file(f"{kstat_root}/{pool}/state") or "").strip()
            if pool in known:
                for p in result["pools"]:
                    if p.get("name") == pool:
                        p["kstat_state"] = state
                continue
            if pool in ("arcstats",):
                continue
            guid = (read_file(f"{kstat_root}/{pool}/guid") or "").strip()
            txgs = (read_file(f"{kstat_root}/{pool}/txgs") or "").strip()
            io_rows = []
            raw_io = read_file(f"{kstat_root}/{pool}/iostats")
            if raw_io:
                io_rows = _split_kstat(raw_io)
            result["pools"].append(
                {
                    "name": pool,
                    "health": "ONLINE" if state.upper() == "ONLINE" else (state or "UNKNOWN").upper(),
                    "kstat_state": state,
                    "guid": guid,
                    "txg": txgs.split()[0] if txgs else None,
                    "size": "",
                    "alloc": "",
                    "free": "",
                    "cap": "",
                    "frag": "",
                    "errors": "0",
                    "io": {r["name"]: r["value"] for r in io_rows},
                }
            )
        arc_raw = read_file(f"{kstat_root}/arcstats")
        if arc_raw:
            rows = {r["name"]: r["value"] for r in _split_kstat(arc_raw)}
            size = rows.get("size", 0)
            max_size = rows.get("c", 0)
            result["arc"] = {
                "size": size,
                "max": max_size,
                "percent": round(100.0 * size / max_size, 1) if max_size else 0.0,
                "hits": rows.get("hits"),
                "misses": rows.get("misses"),
                "iohits": rows.get("iohits"),
                "demand_data_hits": rows.get("demand_data_hits"),
                "demand_data_misses": rows.get("demand_data_misses"),
                "evictions": rows.get("evictions"),
                "mfu_size": rows.get("mfu_size"),
                "mru_size": rows.get("mru_size"),
                "bonus": rows.get("bonus"),
            }

    # Real capacity for datasets comes from `df -T` when zfs utils are missing.
    if True:
        rc, out, err = await exec_on(node, ["df", "-T", "-P"], 3.0)
        if rc == 0:
            zfs_rows = []
            for line in out.splitlines()[1:]:
                cols = line.split()
                if len(cols) >= 7 and cols[1] == "zfs":
                    zfs_rows.append(cols)
            by_pool: dict[str, dict] = {}
            for cols in zfs_rows:
                pool = cols[0].split("/")[0]
                total, used, avail, cap = (int(cols[2]), int(cols[3]), int(cols[4]),
                                           int(str(cols[5]).rstrip("%")))
                cur = by_pool.get(pool)
                if not cur or total > cur["total"]:
                    by_pool[pool] = {
                        "total": total, "used": used, "free": avail, "cap": cap,
                        "mountpoint": cols[6],
                    }
            for pool in result["pools"]:
                stats = by_pool.get(pool.get("name") or "")
                if stats:
                    for key, value in (
                        ("size", _bytes(stats["total"])),
                        ("alloc", _bytes(stats["used"])),
                        ("free", _bytes(stats["free"])),
                        ("cap", f"{stats['cap']}%"),
                    ):
                        if not str(pool.get(key) or "").strip():
                            pool[key] = value
                    pool.setdefault("frag", "")
                    pool.setdefault("errors", "0")
                    pool["mountpoint"] = stats["mountpoint"]
                    pool["size_bytes"] = stats["total"]
                    pool["used_bytes"] = stats["used"]
                    pool["free_bytes"] = stats["free"]
                    pool["cap_percent"] = stats["cap"]
            for name, stats in by_pool.items():
                if name not in {p.get("name") for p in result["pools"]}:
                    result["pools"].append(
                        {
                            "name": name,
                            "health": "ONLINE" if os.path.isdir(kstat_root) else "UNKNOWN",
                            "size": _bytes(stats["total"]),
                            "alloc": _bytes(stats["used"]),
                            "free": _bytes(stats["free"]),
                            "cap": f"{stats['cap']}%",
                            "frag": "",
                            "errors": "0",
                            "size_bytes": stats["total"],
                            "used_bytes": stats["used"],
                            "free_bytes": stats["free"],
                            "cap_percent": stats["cap"],
                            "mountpoint": stats["mountpoint"],
                        }
                    )
            if result["pools"] and not result["source"]:
                result["source"] = "df -T (zfs type)"
        elif err:
            errors.append(err.strip())

    rc, out, err = await exec_on(node,
                                 ["zfs", "list", "-H", "-o", "name,type,used,avail,refer,mountpoint,health"],
                                 3.0)
    if rc == 0 and out.strip():
        keys = "name type used avail refer mountpoint health".split()
        result["datasets"] = _parse_zpool_h(out, " ".join(keys))
    return result
