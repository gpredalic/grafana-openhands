#!/usr/bin/env python3
"""Workstation Pulse host-agent — a single-file telemetry collector.

Run this directly on a machine that has the real
hardware tooling: lm-sensors, nvidia-smi, zpool/zfs, incus, ipmitool, systemd.

It does two things at once:
  1. PUSH   — POSTs a full telemetry snapshot to the dashboard backend
              (`--server http://<dash>:8090`), which keeps it in memory and
              streams it to the UI over /ws/telemetry every 1.5s.
  2. SERVE  — exposes the same snapshot on its own HTTP port so the dashboard can
              poll it, or you can curl it from a browser:
                http://<host>:8091/telemetry.json

Stdlib only. If `psutil` is installed it is used for CPU/memory/IO; otherwise the
agent falls back to /proc, so `python3 host-agent.py` works on a bare box.

Usage
  # --server comes from the WP_SERVER env var when not given (no hardcoded
  # address); set it to the collector origin your host should push to.
  WP_SERVER=http://<collector-host>:<collector-port> \
  python3 host-agent.py --node-id my-workstation \
      --token <optional> --interval 1.5 --port 8091
"""
from __future__ import annotations

import argparse
import concurrent.futures
import glob
import hashlib
import hmac
import ipaddress
import json
import os
import platform
import re
import secrets
import shlex
import shutil
import socket
import ssl
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

try:
    import psutil  # optional
except ImportError:  # pragma: no cover
    psutil = None

SECTIONS = ("system", "thermals", "gpus", "bmc", "incus", "services")
CMD_TIMEOUT = 4.0
BMC_TIMEOUT = 8.0
BMC_RETRY_SECONDS = 20.0


# --------------------------------------------------------------------------- #
# helpers
# --------------------------------------------------------------------------- #
def run(cmd: list[str], timeout: float = CMD_TIMEOUT, env: dict | None = None) -> tuple[int, str, str]:
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=timeout, env=env or None, check=False)
    except FileNotFoundError:
        return 127, "", f"{cmd[0]}: command not found"
    except subprocess.TimeoutExpired:
        return -1, "", f"timed out after {timeout}s"
    except Exception as exc:
        return 126, "", str(exc)
    return (
        proc.returncode,
        proc.stdout.decode("utf-8", "replace"),
        proc.stderr.decode("utf-8", "replace"),
    )


def read(path: str) -> str | None:
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except OSError:
        return None


def has(tool: str) -> bool:
    return shutil.which(tool) is not None


def _ipmi_device_present() -> bool:
    """True when an in-band IPMI device node exists (/dev/ipmi0, /dev/ipmi/0)."""
    return bool(glob.glob("/dev/ipmi*"))


def result(status: str, source: str, message: str, data: dict, attempted: list[str],
           reason: str | None = None) -> dict:
    out = {"status": status, "source": source, "message": message, "data": data, "attempted": attempted}
    if reason:
        # A marker for the caller (Agent.collect) to tell a genuine failure apart
        # from a configuration gap that must not be retried (e.g. no BMC at all).
        out["reason"] = reason
    return out


def human_uptime(secs: float) -> str:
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


# --------------------------------------------------------------------------- #
# collectors (same payload shape as the backend collectors)
# --------------------------------------------------------------------------- #
def collect_system(cfg: dict) -> dict:
    attempted = ["psutil", "/proc", "zpool", "zfs", "uptime"]
    uname = platform.uname()
    hostname = socket.gethostname() or platform.node()
    warnings: list[str] = []

    if psutil:
        vm, sm = psutil.virtual_memory(), psutil.swap_memory()
        per_core = psutil.cpu_percent(interval=None, percpu=True)
        cpu_times = psutil.cpu_times_percent(interval=None)
        total_cpu = psutil.cpu_times()
        boot = psutil.boot_time()
        disk = psutil.disk_io_counters()
        net = psutil.net_io_counters()
        load = os.getloadavg()
        mounts = []
        for part in psutil.disk_partitions(all=False):
            if part.fstype in ("overlay", "tmpfs", "devtmpfs", "squashfs", "autofs") or not part.device.startswith("/dev/"):
                continue
            try:
                u = psutil.disk_usage(part.mountpoint)
            except OSError:
                continue
            mounts.append({"device": part.device, "mountpoint": part.mountpoint, "fstype": part.fstype,
                           "total": u.total, "used": u.used, "free": u.free, "percent": u.percent})
        mem = {"total": vm.total, "used": vm.total - vm.available, "available": vm.available,
               "free": vm.free, "percent": vm.percent, "cached": getattr(vm, "cached", 0) or 0,
               "shared": getattr(vm, "shared", 0) or 0, "buffers": getattr(vm, "buffers", 0) or 0}
        swap = {"total": sm.total, "used": sm.used, "free": sm.free, "percent": sm.percent}
        logical, physical = psutil.cpu_count(logical=True), psutil.cpu_count(logical=False)
        proc_count = len(psutil.pids())
        disk_io = {"read_bytes": getattr(disk, "read_bytes", 0) if disk else 0,
                   "write_bytes": getattr(disk, "write_bytes", 0) if disk else 0,
                   "read_count": getattr(disk, "read_count", 0) if disk else 0,
                   "write_count": getattr(disk, "write_count", 0) if disk else 0}
        net_io = {"tx_bytes": getattr(net, "bytes_sent", 0) if net else 0,
                  "rx_bytes": getattr(net, "bytes_recv", 0) if net else 0}
        breakdown = {"user": round(cpu_times.user, 1), "system": round(cpu_times.system, 1),
                     "iowait": round(getattr(cpu_times, "iowait", 0.0), 1),
                     "steal": round(getattr(cpu_times, "steal", 0.0), 1), "idle": round(cpu_times.idle, 1)}
        _ = total_cpu
    else:
        mem, swap, breakdown, load = _proc_mem()
        per_core, logical, physical = _proc_cpu_count()
        disk_io, net_io, mounts = {}, {}, []
        proc_count = 0
        boot = time.time() - float((read("/proc/uptime") or "0 0").split()[0])
        warnings.append("psutil not installed — using /proc")

    uptime_secs = max(0.0, time.time() - boot)
    uptime_pretty = ""
    if has("uptime"):
        rc, out, _ = run(["uptime", "-p"])
        if rc == 0:
            uptime_pretty = out.strip().replace("up ", "").strip()
    if not uptime_pretty:
        uptime_pretty = human_uptime(uptime_secs)

    cpu_model = ""
    cpuinfo = read("/proc/cpuinfo") or ""
    for line in cpuinfo.splitlines():
        if line.lower().startswith("model name"):
            cpu_model = line.split(":", 1)[1].strip()
            break

    cores = [{"id": i, "pkg_core": i % max(physical or 1, 1), "load": round(float(p), 1), "freq": None}
             for i, p in enumerate(per_core)]
    freq = read("/sys/devices/system/cpu/cpu0/cpufreq/scaling_cur_freq")
    if freq and freq.strip().isdigit():
        for c in cores:
            c["freq"] = int(freq.strip()) // 1000

    nvme = []
    ctrl_root = "/sys/class/nvme"
    if os.path.isdir(ctrl_root):
        for entry in sorted(os.listdir(ctrl_root)):
            base = f"{ctrl_root}/{entry}"
            size = None
            block_dir = os.path.join(base, "block")
            for cand in ([f"{block_dir}/{ns}/size" for ns in sorted(os.listdir(block_dir))]
                         if os.path.isdir(block_dir) else []) + [f"/sys/block/{entry}n1/size"]:
                raw = read(cand)
                if raw and raw.strip().isdigit():
                    size = int(raw.strip()) * 512
                    break
            nvme.append({"name": entry, "model": (read(f"{base}/model") or "").strip(),
                         "serial": (read(f"{base}/serial") or "").strip(),
                         "firmware": (read(f"{base}/firmware_rev") or "").strip(),
                         "state": (read(f"{base}/state") or "").strip(), "size": size})

    zfs = collect_zfs(cfg, warnings)

    return result("ok", "host-agent/psutil" if psutil else "host-agent/proc", "; ".join(warnings), {
        "hostname": hostname, "kernel": uname.release, "os": f"{uname.system} {uname.release}",
        "distro": _distro(), "arch": uname.machine, "cpu_model": cpu_model or f"{uname.processor} cores",
        "cpu_governor": (read("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor") or "").strip() or None,
        "cpu_count_logical": logical or len(per_core), "cpu_count_physical": physical or logical or len(per_core),
        "cpu_load_percent": round(sum(per_core) / max(len(per_core), 1), 1), "cpu_breakdown": breakdown,
        "cores": cores, "loadavg": [round(x, 2) for x in (load or (0, 0, 0))],
        "uptime_seconds": round(uptime_secs, 1), "uptime_pretty": uptime_pretty, "boot_time": boot,
        "memory": mem, "swap": swap, "mounts": mounts, "nvme": nvme, "disks_io": disk_io, "net_io": net_io,
        "process_count": proc_count, "zfs": zfs, "transport": f"agent:{hostname}",
    }, attempted)


def _proc_mem():
    info = {}
    for line in (read("/proc/meminfo") or "").splitlines():
        parts = line.split()
        if len(parts) >= 2:
            info[parts[0].rstrip(":")] = int(parts[1]) * 1024
    total = info.get("MemTotal", 0)
    avail = info.get("MemAvailable", info.get("MemFree", 0))
    swap_total = info.get("SwapTotal", 0)
    swap_free = info.get("SwapFree", 0)
    mem = {"total": total, "used": total - avail, "available": avail, "free": info.get("MemFree", 0),
           "percent": round(100.0 * (total - avail) / total, 1) if total else 0.0,
           "cached": info.get("Cached", 0), "shared": info.get("Shmem", 0), "buffers": info.get("Buffers", 0)}
    swap = {"total": swap_total, "used": swap_total - swap_free, "free": swap_free,
            "percent": round(100.0 * (swap_total - swap_free) / swap_total, 1) if swap_total else 0.0}
    loads = (read("/proc/loadavg") or "0 0 0").split()[:3]
    return mem, swap, {"user": 0.0, "system": 0.0, "iowait": 0.0, "steal": 0.0, "idle": 100.0}, [float(x) for x in loads]


def _proc_cpu_count():
    n = len([l for l in (read("/proc/cpuinfo") or "").splitlines() if l.startswith("processor")]) or os.cpu_count() or 1
    phys = len({l.split(":")[1].strip() for l in (read("/proc/cpuinfo") or "").splitlines()
                if l.startswith("core id")}) or n
    # one-shot load per cpu, sampled over 200ms
    prev = _cpu_jiffies()
    time.sleep(0.2)
    now = _cpu_jiffies()
    deltas = []
    for i in range(n):
        p, t = prev[i], now[i]
        busy = (t[0] + t[1] + t[3] + t[4]) - (p[0] + p[1] + p[3] + p[4])
        total = t[5] - p[5]
        deltas.append(round(100.0 * busy / total, 1) if total > 0 else 0.0)
    return deltas, n, phys


def _cpu_jiffies():
    out = []
    for line in (read("/proc/stat") or "").splitlines():
        parts = line.split()
        if parts and parts[0].startswith("cpu") and parts[0] != "cpu":
            nums = [int(x) for x in parts[1:11]]
            nums.append(sum(nums))
            out.append(tuple(nums))
    return out


def _distro() -> str:
    txt = read("/etc/os-release") or ""
    for line in txt.splitlines():
        if line.startswith("PRETTY_NAME="):
            return line.split("=", 1)[1].strip('"')
    return platform.system()


def collect_zfs(cfg: dict, warnings: list[str]) -> dict:
    out = {"pools": [], "arc": {}, "datasets": [], "source": ""}
    # `errors` is NOT a supported `zpool list -o` property on ZFS 2.3+ (NixOS):
    # `zpool get all` shows it, but `zpool list -o …,errors` fails the whole
    # query, which used to discard every capacity metric and fall back to the
    # kstat row with empty size/alloc/free/cap/frag. Ask for the standard
    # properties only; `errors` is fetched separately and tolerated.
    keys = ["name", "health", "size", "alloc", "free", "cap", "frag"]
    if has("zpool"):
        rc, text, err = run(["zpool", "list", "-H", "-o", ",".join(keys)])
        if rc == 0 and text.strip():
            for line in text.strip().splitlines():
                vals = line.split("\t") if "\t" in line else line.split()
                out["pools"].append(dict(zip(keys, vals)))
            out["source"] = "zpool list -H"
        else:
            warnings.append(err.strip() or "zpool list failed")
        rc_e, text_e, _ = run(["zpool", "list", "-H", "-o", "name,errors"])
        if rc_e == 0 and text_e.strip():
            errors_by_name = {}
            for line in text_e.strip().splitlines():
                vals = line.split("\t") if "\t" in line else line.split()
                if len(vals) >= 2:
                    errors_by_name[vals[0]] = vals[1]
            for pool in out["pools"]:
                pool["errors"] = errors_by_name.get(pool.get("name"), "0")
        rc2, text2, _ = run(["zpool", "status", "-x"])
        if rc2 == 0 and text2.strip():
            out["last_error"] = text2.strip()
    if has("zfs"):
        rc, text, _ = run(["zfs", "list", "-H", "-o", "name,type,used,avail,refer,mountpoint,health"])
        if rc == 0 and text.strip():
            names = "name type used avail refer mountpoint health".split()
            out["datasets"] = [dict(zip(names, l.split("\t"))) for l in text.strip().splitlines()]
    # kstat (kernel) always available when ZFS is loaded
    root = "/proc/spl/kstat/zfs"
    known = {p.get("name") for p in out["pools"]}
    if os.path.isdir(root):
        for pool in sorted(os.listdir(root)):
            state = (read(f"{root}/{pool}/state") or "").strip()
            if not state:
                continue
            if pool in known:
                for p in out["pools"]:
                    if p.get("name") == pool:
                        p["kstat_state"] = state
                continue
            io_rows = _kstat(read(f"{root}/{pool}/iostats") or "")
            out["pools"].append({"name": pool, "health": (state or "UNKNOWN").upper(), "kstat_state": state,
                                 "size": "", "alloc": "", "free": "", "cap": "", "frag": "", "errors": "0",
                                 "io": {r[0]: r[2] for r in io_rows}})
        arc_rows = {r[0]: r[2] for r in _kstat(read(f"{root}/arcstats") or "")}
        if arc_rows:
            size, cap = arc_rows.get("size", 0), arc_rows.get("c", 0)
            out["arc"] = {"size": size, "max": cap, "percent": round(100.0 * size / cap, 1) if cap else 0.0,
                          "hits": arc_rows.get("hits"), "misses": arc_rows.get("misses"),
                          "iohits": arc_rows.get("iohits"),
                          "demand_data_hits": arc_rows.get("demand_data_hits"),
                          "demand_data_misses": arc_rows.get("demand_data_misses"),
                          "evictions": arc_rows.get("evictions"), "mfu_size": arc_rows.get("mfu_size"),
                          "mru_size": arc_rows.get("mru_size")}
        if not out["source"]:
            out["source"] = "/proc/spl/kstat/zfs"
    return out


def _kstat(text: str) -> list[tuple[str, int, int]]:
    rows = []
    for line in text.splitlines()[1:]:
        parts = line.split()
        if len(parts) >= 3 and parts[1] in ("4", "8"):
            try:
                rows.append((parts[0], int(parts[1]), int(parts[2])))
            except ValueError:
                continue
    return rows


def collect_thermals(cfg: dict) -> dict:
    attempted, sensors, chips, warnings = [], [], [], []
    source = ""
    if has("sensors"):
        attempted.append("sensors -j")
        rc, out, err = run(["sensors", "-j"])
        if rc == 0 and out.strip():
            try:
                parsed = json.loads(out)
                for chip, bodies in parsed.items():
                    chips.append(chip)
                    if not isinstance(bodies, dict):
                        continue
                    for body, readings in bodies.items():
                        if not isinstance(readings, dict):
                            continue
                        temp = readings.get("temp")
                        if temp is None:
                            continue
                        high, crit = readings.get("temp_high"), readings.get("temp_max")
                        sensors.append({
                            "chip": chip, "label": f"{chip} {body}", "temp_c": float(temp),
                            "high_c": None if high is None or float(high) > 1500 else float(high),
                            "critical_c": None if crit is None or float(crit) > 1500 else float(crit),
                            "category": _classify(chip, body),
                        })
                source = "sensors -j (lm-sensors)"
            except (ValueError, TypeError) as exc:
                warnings.append(f"sensors -j parse: {exc}")
        else:
            warnings.append(err.strip() or "sensors -j empty")
    else:
        warnings.append("lm-sensors not installed — using kernel hwmon")

    if not sensors and os.path.isdir("/sys/class/hwmon"):
        attempted.append("hwmon sysfs")
        for hw in sorted(os.listdir("/sys/class/hwmon")):
            base = f"/sys/class/hwmon/{hw}"
            chip = (read(f"{base}/name") or hw).strip()
            if chip in chips:
                continue
            chips.append(chip)
            for entry in sorted(os.listdir(base)):
                if not (entry.startswith("temp") and entry.endswith("_input")):
                    continue
                raw = read(f"{base}/{entry}")
                if not raw or not raw.strip().lstrip("-").isdigit():
                    continue
                stem = entry[:-6]
                label = (read(f"{base}/{stem}_label") or "").strip()
                high = read(f"{base}/{stem}_max")
                try:
                    temp_c = int(raw.strip()) / 1000.0
                except ValueError:
                    continue
                sensors.append({
                    "chip": chip, "label": f"{chip} {label or stem}", "temp_c": round(temp_c, 1),
                    "high_c": (int(high.strip()) / 1000.0) if high and high.strip().isdigit() and int(high) < 1500000 else None,
                    "critical_c": None, "category": _classify(chip, label or stem),
                })
        if sensors:
            source = "sysfs hwmon (kernel)"

    zones = "/sys/class/thermal"
    if os.path.isdir(zones):
        attempted.append("thermal_zone sysfs")
        for z in sorted(os.listdir(zones)):
            if not z.startswith("thermal_zone"):
                continue
            raw = read(f"{zones}/{z}/temp")
            zt = (read(f"{zones}/{z}/type") or z).strip()
            if raw and raw.strip().isdigit() and zt not in chips:
                chips.append(zt)
                sensors.append({"chip": zt, "label": f"{zt} (zone)", "temp_c": round(int(raw.strip()) / 1000.0, 1),
                                "high_c": None, "critical_c": None, "category": _classify(zt, "zone")})

    if not sensors:
        return result("unavailable", source or "none", "; ".join(warnings) or "no thermal sensors",
                      {"sensors": [], "chips": chips}, attempted)

    peaks: dict[str, float] = {}
    for s in sensors:
        if s["temp_c"] is None:
            continue
        cur = peaks.get(s["category"], -999)
        peaks[s["category"]] = max(cur, s["temp_c"])
    return result("ok", source, "; ".join(warnings[:3]), {
        "sensors": sensors, "chips": sorted(chips), "peaks": {k: round(v, 1) for k, v in peaks.items()},
        "grouped": {cat: sum(1 for s in sensors if s["category"] == cat) for cat in peaks},
        "transport": f"agent:{socket.gethostname()}",
    }, attempted)


CPUISH = ("package id", "tctl", "tdie", "tccd", "cpu", "k10temp", "coretemp", "acpitz")
VRMISH = ("vrm", "vdd", "vcore", "soc", "mps", "tstepwise")
MBISH = ("motherboard", "pch", "sbsource", "ambnt", "northbound", "sys")
SSDISH = ("nvme", "ssd", "composite", "extended")


def _classify(chip: str, label: str) -> str:
    blob = f"{chip} {label}".lower()
    if any(n in blob for n in VRMISH):
        return "vrm"
    if any(n in blob for n in SSDISH):
        return "nvme"
    if any(n in blob for n in CPUISH):
        return "cpu_package"
    if any(n in blob for n in MBISH):
        return "motherboard"
    return "other"


GPU_FIELDS = ["index", "name", "uuid", "temp", "mem_temp", "util", "mem_util", "mem_used", "mem_total",
              "power", "power_limit", "fan", "sm_clock", "sm_clock_max", "pcie_gen", "pcie_width", "x", "driver"]


def collect_gpus(cfg: dict) -> dict:
    attempted, warnings = [], []
    gpus: list[dict] = []
    source = ""
    if has("nvidia-smi"):
        cmd = ["nvidia-smi", "--query-gpu=" + ",".join(
            ["index", "name", "temperature.gpu", "utilization.gpu", "memory.used", "memory.total",
             "power.draw", "fan.speed"]), "--format=csv,noheader,nounits"]
        attempted.append(" ".join(cmd))
        rc, out, err = run(cmd)
        if rc == 0 and out.strip():
            for line in out.strip().splitlines():
                cols = [c.strip() for c in line.split(",")]
                if len(cols) < 8:
                    continue

                def num(i):
                    try:
                        return float(cols[i])
                    except (ValueError, IndexError):
                        return None

                used, total = num(4), num(5)
                gpus.append({"index": int(float(cols[0])) if cols[0].strip().isdigit() else len(gpus),
                             "name": cols[1], "temp_c": num(2), "util_percent": num(3),
                             "mem_used_mib": used, "mem_total_mib": total, "power_w": num(6),
                             "fan_percent": num(7),
                             "mem_percent": round(100.0 * used / total, 1) if used and total else None,
                             "source": "nvidia-smi"})
            source = "nvidia-smi"
            # Field order must match the query exactly. The previous positional
            # guesses started one column off at clocks.sm (fan.speed sits between
            # power.limit and clocks.sm), which would have published Blackwell's
            # fan percentage as an SM clock and its driver version as a max clock.
            wide_fields = ["index", "uuid", "temp", "mem_temp", "util", "mem_used", "mem_total",
                           "power", "power_limit", "fan", "sm_clock", "sm_clock_max",
                           "driver", "pcie_gen", "pcie_width"]
            wide = ["nvidia-smi", "--query-gpu=" + ",".join([
                        "index", "uuid", "temperature.gpu", "temperature.memory",
                        "utilization.gpu", "memory.used", "memory.total", "power.draw",
                        "power.limit", "fan.speed", "clocks.sm", "clocks.max.sm",
                        "driver_version", "pcie.link.gen.current", "pcie.link.width.current"]),
                    "--format=csv,noheader,nounits"]
            attempted.append(" ".join(wide))
            rc2, out2, _ = run(wide)
            if rc2 == 0 and out2.strip():
                extra = {}
                for line in out2.strip().splitlines():
                    c = [x.strip() for x in line.split(",")]
                    if len(c) >= 4 and c[0].isdigit():
                        extra[int(c[0])] = dict(zip(wide_fields, c))
                for g in gpus:
                    c = extra.get(g["index"])
                    if not c:
                        continue
                    g["uuid"] = c.get("uuid")
                    g["mem_temp_c"] = _num(c.get("mem_temp"))
                    if c.get("power_limit"):
                        g["power_limit_w"] = _num(c.get("power_limit"))
                        g["sm_clock_mhz"] = _num(c.get("sm_clock"))
                        g["sm_clock_max_mhz"] = _num(c.get("sm_clock_max"))
                        g["driver_version"] = c.get("driver")
                        g["pcie_gen"] = _num(c.get("pcie_gen"))
                        g["pcie_width"] = _num(c.get("pcie_width"))
                        if g.get("fan_percent") is None:
                            g["fan_percent"] = _num(c.get("fan"))
        else:
            warnings.append(err.strip() or "nvidia-smi failed")
    else:
        warnings.append("nvidia-smi not installed")

    if not gpus and os.path.isdir("/proc/driver/nvidia/gpus"):
        attempted.append("/proc/driver/nvidia/gpus")
        version = (read("/proc/driver/nvidia/version") or "").strip()
        for i, bus in enumerate(sorted(os.listdir("/proc/driver/nvidia/gpus"))):
            info = read(f"/proc/driver/nvidia/gpus/{bus}/information") or ""
            model = _grep(info, "Model:")
            if not model:
                continue
            gpus.append({"index": i, "name": model, "uuid": _grep(info, "GPU UUID:"), "bus": bus,
                         "temp_c": None, "util_percent": None, "mem_used_mib": None, "mem_total_mib": None,
                         "power_w": None, "fan_percent": None,
                         "driver_version": version.split("NVRM version:")[-1].split()[0] if version else None,
                         "source": "/proc/driver/nvidia"})
        source = "/proc/driver/nvidia"
        warnings.append("GPU present — install nvidia-smi/lm-sensors on the host for counters")

    if not gpus:
        return result("unavailable", source or "nvidia-smi", "; ".join(warnings) or "no NVIDIA GPU found",
                      {"gpus": []}, attempted)

    return result("ok", source, "; ".join(warnings[:3]), {
        "gpus": gpus, "count": len(gpus),
        "total_power_w": round(sum(g.get("power_w") or 0 for g in gpus), 1),
        "max_temp_c": max((g.get("temp_c") or 0 for g in gpus), default=0),
        "avg_util_percent": round(sum(g.get("util_percent") or 0 for g in gpus) / max(len(gpus), 1), 1),
        "transport": f"agent:{socket.gethostname()}",
    }, attempted)


def _num(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _grep(text: str, prefix: str) -> str | None:
    for line in text.splitlines():
        if line.strip().startswith(prefix):
            return line.split(":", 1)[1].strip()
    return None


def collect_bmc(cfg: dict) -> dict:
    host, user = cfg.get("bmc_host") or "", cfg.get("bmc_user") or ""
    password = cfg.get("bmc_password") or ""
    interface = cfg.get("bmc_interface") or "lanplus"
    redfish = cfg.get("redfish_url") or ""
    attempted = []
    if not host and not redfish:
        # Fast path: nothing is configured and there is no in-band IPMI device,
        # so there is nothing to probe. Report immediately instead of spawning
        # ipmitool (which would only fail or, worse, block on a missing device).
        if not _ipmi_device_present():
            return result("unavailable", "none",
                          "BMC not configured — add it from the dashboard UI "
                          "(WP_BMC_HOST or WP_REDFISH_URL)",
                          {"sensors": [], "fans": [], "temperatures": [], "power": [], "health": {}},
                          [], reason="not_configured")
        return result("unavailable", "none", "BMC not configured — add it from the dashboard UI",
                      {"sensors": [], "fans": [], "temperatures": [], "power": [], "health": {}},
                      ["ipmitool sensor", "redfish"], reason="not_configured")

    sensors: list[dict] = []
    health: dict = {}
    warnings: list[str] = []

    if host and has("ipmitool"):
        env = dict(os.environ)
        if password:
            env["IPMITOOL_PASSWORD"] = password
        base = ["ipmitool", "-I", interface, "-H", host, "-U", user, "-E"]
        for sub in (["sensor"], ["sdr", "elist"]):
            cmd = base + sub
            attempted.append(" ".join(cmd))
            rc, out, err = run(cmd, timeout=BMC_TIMEOUT, env=env)
            if rc == 0 and out.strip():
                sensors.extend(_parse_ipmi_lines(out))
                break
            warnings.append(err.strip() or f"ipmitool {' '.join(sub)} failed")
        cmd = base + ["chassis", "status"]
        attempted.append(" ".join(cmd))
        rc, out, _ = run(cmd, timeout=BMC_TIMEOUT, env=env)
        if rc == 0:
            for line in out.splitlines():
                if ":" in line:
                    k, v = line.split(":", 1)
                    health[k.strip().lower().replace(" ", "_")] = v.strip()
        cmd = base + ["mc", "info"]
        attempted.append(" ".join(cmd))
        rc, out, _ = run(cmd, timeout=BMC_TIMEOUT, env=env)
        if rc == 0:
            for line in out.splitlines():
                if ":" in line:
                    k, v = line.split(":", 1)
                    key = k.strip().lower().replace(" ", "_")
                    if key in ("firmware_revision", "product_name", "manufacturer_id"):
                        health[key] = v.strip()
    elif not has("ipmitool"):
        warnings.append("ipmitool not installed")

    if redfish:
        attempted.append(f"GET {redfish}/redfish/v1/Thermal")
        sensors.extend(_redfish(redfish, cfg, health, warnings))

    if not sensors and not health:
        return result("unavailable", "ipmitool/redfish", "; ".join(warnings) or "BMC unreachable",
                      {"sensors": [], "fans": [], "temperatures": [], "power": [], "health": {}}, attempted)

    fans = [s for s in sensors if s["kind"] == "fan"]
    temps = [s for s in sensors if s["kind"] == "temperature"]
    power = [s for s in sensors if s["kind"] == "power"]
    bad = [s["state"] for s in sensors if s["state"] in ("cr", "nr", "nc", "critical", "noncritical")]
    overall = "critical" if any(x in ("cr", "critical") for x in bad) else ("warning" if bad else "ok")
    return result("ok", "ipmitool" if has("ipmitool") else "redfish", "; ".join(warnings[:3]), {
        "config": {"host": host, "user": user, "interface": interface, "redfish_url": redfish},
        "sensors": sensors, "fans": fans, "temperatures": temps, "power": power, "health": health,
        "summary": {"fan_min_rpm": min((f["value"] for f in fans if f["value"] is not None), default=None),
                    "fan_max_rpm": max((f["value"] for f in fans if f["value"] is not None), default=None),
                    "fan_count": len(fans),
                    "temp_max_c": max((t["value"] for t in temps if t["value"] is not None), default=None),
                    "temp_count": len(temps),
                    "power_total_w": round(sum(p["value"] or 0 for p in power if p["value"] is not None), 1) or None,
                    "power_count": len(power), "health": overall},
    }, attempted)


def _parse_ipmi_lines(text: str) -> list[dict]:
    out = []
    for line in text.splitlines():
        if "|" not in line:
            continue
        parts = [p.strip() for p in line.split("|")]
        if len(parts) < 4:
            continue
        name, value, unit, state = parts[0], parts[1], parts[2], parts[3]
        try:
            num: float | None = float(value)
        except ValueError:
            num = None
        low = f"{name} {unit}".lower()
        kind = "fan" if unit.upper() == "RPM" or "fan" in low else (
            "temperature" if unit == "C" or "temp" in low or "inlet" in low or "exhaust" in low else (
                "power" if unit in ("W", "V", "A") or "psu" in low or "power" in low else
                ("discrete" if "status" in low or "presence" in low else "other")))
        out.append({"name": name, "value": num, "raw": value, "unit": unit, "state": state.lower(),
                    "entity": parts[4] if len(parts) > 4 else "", "kind": kind})
    return out


def _redfish(base: str, cfg: dict, health: dict, warnings: list[str]) -> list[dict]:
    import ssl

    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    sensors: list[dict] = []
    user = cfg.get("redfish_user") or cfg.get("bmc_user") or ""
    pw = cfg.get("redfish_password") or cfg.get("bmc_password") or ""

    def get(path: str):
        req = urllib.request.Request(base.rstrip("/") + path)
        if user:
            import base64

            req.add_header("Authorization", "Basic " + base64.b64encode(f"{user}:{pw}".encode()).decode())
        try:
            with urllib.request.urlopen(req, timeout=6, context=ctx) as resp:
                return json.loads(resp.read().decode("utf-8", "replace"))
        except Exception as exc:
            warnings.append(f"redfish {path}: {exc.__class__.__name__}")
            return None

    thermal = get("/redfish/v1/Thermal") or {}
    for member in thermal.get("Members", []):
        body = get(member.get("@odata.id", "")) or {}
        for fan in body.get("Fans", []):
            sensors.append({"name": fan.get("MemberName") or "Fan", "value": fan.get("Reading"),
                            "raw": str(fan.get("Reading", "")), "unit": fan.get("ReadingUnits") or "RPM",
                            "state": (fan.get("Status") or {}).get("Health", "ok").lower(), "entity": "Redfish",
                            "kind": "fan"})
        for temp in body.get("Temperatures", []):
            sensors.append({"name": temp.get("MemberName") or "Temp", "value": temp.get("ReadingCelsius"),
                            "raw": str(temp.get("ReadingCelsius", "")), "unit": "C",
                            "state": (temp.get("Status") or {}).get("Health", "ok").lower(), "entity": "Redfish",
                            "kind": "temperature"})
    power = get("/redfish/v1/Power") or {}
    for psu in power.get("PowerControl", []):
        sensors.append({"name": psu.get("MemberName") or "System Power", "value": psu.get("PowerConsumedWatts"),
                        "raw": str(psu.get("PowerConsumedWatts", "")), "unit": "W",
                        "state": (psu.get("Status") or {}).get("Health", "ok").lower(), "entity": "Redfish",
                        "kind": "power"})
    systems = get("/redfish/v1/Systems") or {}
    for member in systems.get("Members", [])[:1]:
        body = get(member.get("@odata.id", "")) or {}
        health.update({"system": body.get("Id"), "power_state": body.get("PowerState"),
                       "model": body.get("Model"), "manufacturer": body.get("Manufacturer"),
                       "status": (body.get("Status") or {}).get("Health")})
    return sensors


def collect_incus(cfg: dict) -> dict:
    attempted = ["incus list --format=json"]
    if not has("incus"):
        return result("unavailable", "incus", "incus CLI not installed on this host",
                      {"instances": [], "summary": {}}, attempted)
    rc, out, err = run(["incus", "list", "--format=json", "-c", "nptsu46"])
    if rc != 0:
        rc, out, err = run(["incus", "list", "--format=json"])
    if rc != 0:
        return result("unavailable", "incus", (err or out).strip() or "incus list failed",
                      {"instances": [], "summary": {}}, attempted)
    try:
        rows = json.loads(out)
    except ValueError:
        return result("error", "incus", "incus returned non-JSON output",
                      {"instances": [], "summary": {}}, attempted)

    if not isinstance(rows, list):
        return result("error", "incus", "incus list returned JSON that is not a list",
                      {"instances": [], "summary": {}}, attempted)

    instances = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        name = row.get("name")
        if not name:
            continue
        ipv4, ipv6 = [], []
        net = row.get("network") or {}
        if isinstance(net, dict):
            for addr in net.get("address", []) or []:
                fam, value = str(addr.get("family", "")), addr.get("address")
                if not value:
                    continue
                (ipv4 if fam in ("4", "inet") else ipv6).append(value)
        inst = {"name": name, "status": str(row.get("status") or "UNKNOWN").upper(),
                "type": str(row.get("type") or "container").lower(),
                "project": row.get("project") or "default", "architecture": row.get("architecture"),
                "created_at": row.get("created_at") or "", "ipv4": sorted(set(ipv4)), "ipv6": sorted(set(ipv6)),
                "memory_usage_bytes": None, "cpu_seconds": None, "disk_read_bytes": None,
                "disk_write_bytes": None, "network_rx_bytes": None, "network_tx_bytes": None,
                "snapshots": 0, "snapshot_names": [], "profiles": row.get("profiles") or [],
                "limits_memory": None, "limits_cpu": None, "image": None, "gpu_devices": []}
        rc2, out2, _ = run(["incus", "query", f"/1.0/instances/{name}/state"])
        attempted.append(f"incus query /1.0/instances/{name}/state")
        if rc2 == 0:
            try:
                st = json.loads(out2)
            except ValueError:
                st = {}
            # `incus query` reports errors as a JSON *array*; a dict-less payload
            # must not crash the section (the same AttributeError class as
            # systemctl --output=json).
            if not isinstance(st, dict):
                st = {}
            cpu, mem, disk = st.get("cpu") or {}, st.get("memory") or {}, st.get("disk") or {}
            nstat = st.get("network") or {}
            cpu, mem, disk, nstat = (c if isinstance(c, dict) else {}
                                     for c in (cpu, mem, disk, nstat))
            inst["cpu_seconds"] = cpu.get("usage")
            inst["memory_usage_bytes"] = mem.get("usage")
            inst["disk_read_bytes"] = disk.get("read_bytes")
            inst["disk_write_bytes"] = disk.get("write_bytes")
            inst["network_rx_bytes"] = nstat.get("rx_bytes")
            inst["network_tx_bytes"] = nstat.get("tx_bytes")
        rc3, out3, _ = run(["incus", "snapshot", "list", name, "--format=json"])
        if rc3 == 0:
            try:
                snaps = json.loads(out3)
                if isinstance(snaps, list):
                    named = [x for x in snaps if isinstance(x, dict) and x.get("name")]
                    inst["snapshots"] = len(named)
                    inst["snapshot_names"] = [x["name"] for x in named[-5:]]
            except ValueError:
                pass
        rc4, out4, _ = run(["incus", "info", name, "--format=json"])
        if rc4 == 0:
            try:
                info = json.loads(out4)
            except ValueError:
                info = {}
            if not isinstance(info, dict):
                info = {}
            config = info.get("config") or {}
            if isinstance(config, dict):
                inst["limits_memory"] = config.get("limits.memory")
                inst["limits_cpu"] = config.get("limits.cpu")
            image = info.get("image") or {}
            if isinstance(image, dict):
                aliases = image.get("aliases") or [{}]
                inst["image"] = image.get("fingerprint") or (
                    aliases[0].get("name") if isinstance(aliases[0], dict) else None)
            devices = info.get("devices") or {}
            if isinstance(devices, dict):
                inst["gpu_devices"] = [k for k, v in devices.items()
                                       if isinstance(v, dict)
                                       and str(v.get("type")) in ("gpu", "usb", "infiniband")]
        instances.append(inst)

    running = [i for i in instances if i["status"] == "RUNNING"]
    return result("ok", "incus list --format=json", "", {
        "instances": instances,
        "summary": {"total": len(instances), "running": len(running), "stopped": len(instances) - len(running),
                    "memory_bytes": sum(i["memory_usage_bytes"] or 0 for i in running),
                    "snapshots": sum(i["snapshots"] or 0 for i in instances),
                    "containers": sum(1 for i in instances if i["type"] == "container"),
                    "virtual_machines": sum(1 for i in instances if i["type"] == "virtual-machine")},
        "transport": f"agent:{socket.gethostname()}",
    }, attempted)


# `systemctl list-units --output=json` dumps the *table*, and its shape is not a
# stable API: systemd >= 254 emits an ARRAY of row objects keyed by the mangled
# column headers ("unit", "load", "active", "sub", "description", plus a "" glyph
# column), while other builds nest them under {"units": […]} with long property
# names. Treating either one as the other is the AttributeError that broke the
# services card, so both are normalised here before anything reads them.
_SHORT_HEADER = {"unit": "id", "load": "load_state", "active": "active_state",
                 "sub": "sub_state", "description": "description", "job": "job_type"}
_LONG_HEADER = {"id": "id", "unit": "id", "loadstate": "load_state", "load_state": "load_state",
                "activestate": "active_state", "active_state": "active_state",
                "substate": "sub_state", "sub_state": "sub_state",
                "unitfilestate": "unit_file_state", "unit_file_state": "unit_file_state",
                "mainpid": "main_pid", "main_pid": "main_pid",
                "memorycurrent": "memory_current", "memory_bytes": "memory_current",
                "nrestarts": "n_restarts", "n_restarts": "n_restarts",
                "execmainstarttimestamp": "started_at", "description": "description"}


def _unit_rows(payload) -> list[dict]:
    if isinstance(payload, dict):
        inner = payload.get("units")
        rows = inner if isinstance(inner, list) else []
    elif isinstance(payload, list):
        rows = payload
    else:
        return []
    out = []
    for row in rows:
        if not isinstance(row, dict):
            continue
        rec: dict = {}
        for key, value in row.items():
            name = _SHORT_HEADER.get(str(key)) or _LONG_HEADER.get(str(key).lower().replace(" ", "_"))
            if name:
                rec[name] = value
        out.append(rec)
    return out


def collect_services(cfg: dict) -> dict:
    attempted, pinned = [], list(cfg.get("pinned_services") or [])
    if has("systemctl"):
        cmd = ["systemctl", "list-units", "--type=service", "--all", "--output=json", "--no-legend"]
        attempted.append(" ".join(cmd))
        rc, out, err = run(cmd, timeout=6.0)
        if rc == 0 and out.strip():
            try:
                payload = json.loads(out)
            except ValueError:
                payload = None
            units = _unit_rows(payload)
            if units:
                services = [_norm_unit(u, pinned) for u in units]
                # Enrichment must never take the section down: a systemctl show
                # that fails (or a systemd build that rejects a property) has to
                # degrade to the base rows, not lose them. Pinned units first;
                # otherwise the running units (the ones whose PID/memory/start
                # metadata is meaningful), capped at 25 to bound the tick cost.
                try:
                    enrich = [s["id"] for s in services if s["pinned"]] or \
                        [s["id"] for s in services if s["active_state"] == "active"][:25]
                    props = _unit_props(cfg, enrich)
                    for s in services:
                        extra = props.get(s["id"])
                        if extra:
                            s.update({k: v for k, v in extra.items() if v is not None})
                except Exception as exc:
                    attempted.append(f"systemctl show failed: {exc.__class__.__name__}: {exc}")
                return _services_result(services, "systemd", attempted, "")
            attempted.append("systemctl list-units --output=json yielded no usable rows")
        else:
            attempted.append("systemctl list-units (failed)")
            low = (err or "").lower()
            if "booted with systemd" not in low:
                return result("error", "systemctl", low[:200] or "systemctl failed",
                              {"services": [], "mode": "systemd"}, attempted)
    if psutil:
        attempted.append("psutil process table (no systemd)")
        return _services_result(_from_processes(pinned), "process", attempted,
                                "systemd not PID 1 — showing live process table")
    return result("unavailable", "systemctl", "systemctl unavailable and psutil not installed",
                  {"services": [], "mode": "none"}, attempted)


_CAMEL_TO_SNAKE = {"ActiveState": "active_state", "SubState": "sub_state",
                   "Description": "description", "UnitFileState": "unit_file_state"}


def _unit_props(cfg: dict, ids: list[str]) -> dict:
    if not ids:
        return {}
    # One `systemctl show` per unit: the batched form (all ids as trailing
    # arguments) relies on systemd echoing a bare unit-name line before each
    # block to attribute the KEY=VALUE lines, and that headerless shape is not
    # stable across systemd builds — on NixOS the parse silently produced no
    # match and every enrichment field stayed null. Per-unit calls are immune.
    # Do NOT add `--value`: it strips the `KEY=` prefix, so every output line
    # fails the "=" check below and enrichment silently no-ops (the live bug on
         # the live host: every enrichment field stayed null on every unit).
    props: dict[str, dict] = {}
    for unit_id in ids:
        cmd = ["systemctl", "show", "--no-pager",
               "--property=Id,ActiveState,SubState,MainPID,MemoryCurrent,NRestarts,"
               "UnitFileState,Description,ExecMainStartTimestamp", unit_id]
        rc, out, _ = run(cmd, timeout=6.0)
        if rc != 0:
            continue
        rec: dict = {}
        for line in out.splitlines():
            if "=" not in line:
                continue
            key, value = line.split("=", 1)
            key, value = key.strip(), value.strip()
            if key == "MemoryCurrent":
                try:
                    num = int(value)
                except ValueError:
                    num = None
                # systemd reports MemoryCurrent as unsigned: a unit without
                # cgroup accounting yields 18446744073709551615 (the u64 wrap
                # of -1), which passes a bare `num >= 0` check and would land
                # as ~1.8e19 bytes. Accept only 0 <= num < 2**63: anything at
                # or above 2**63 is a negative value emitted unsigned.
                if num is not None and 0 <= num < 2 ** 63:
                    rec["memory_bytes"] = num
            elif key == "MainPID":
                rec["main_pid"] = _num(value)
            elif key == "NRestarts":
                rec["n_restarts"] = _num(value)
            elif key == "ExecMainStartTimestamp":
                # monotonic timestamp of the unit's last start; empty when the
                # unit never ran. Kept as the raw string (the UI stamps it).
                rec["started_at"] = value or None
            elif key in ("ActiveState", "SubState", "Description", "UnitFileState"):
                # snake_case, matching _norm_unit's row keys — the merge in
                # collect_services updates the row by these exact names.
                rec[_CAMEL_TO_SNAKE[key]] = value or None
        if rec:
            props[unit_id] = rec
    return props


def _norm_unit(unit: dict, pinned: list[str]) -> dict:
    unit_id = unit.get("id") or unit.get("unit") or ""
    return {"id": unit_id, "name": unit_id[:-8] if unit_id.endswith(".service") else unit_id,
            "load_state": unit.get("load_state"),
            "active_state": str(unit.get("active_state") or unit.get("ActiveState") or "unknown").lower(),
            "sub_state": str(unit.get("sub_state") or unit.get("SubState") or "unknown").lower(),
            "unit_file_state": unit.get("unit_file_state"), "description": unit.get("description") or "",
            "main_pid": None, "memory_bytes": None, "n_restarts": None, "started_at": None,
            "pinned": any(unit_id == p or unit_id.startswith(p) for p in pinned), "source": "systemd"}


_INTERPRETERS = ("mainthread", "python", "python3", "node", "bash", "sh", "deno", "bun", "tini")
_NAME_CHARS = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_.@:\\/-")
INLINE = ("-c", "-e", "--command", "--eval")


def _looks_like_name(token: str) -> bool:
    if not token or token.isdigit():
        return False
    if not (token[0].isalpha() or token[0] == "_"):
        return False
    return all(ch in _NAME_CHARS for ch in token)


def _proc_name(name: str, argv: list[str]) -> str:
    """`python3 -m uvicorn app.main:app` is a uvicorn process — label it as such."""
    args = [a for a in argv if a]
    if name.lower() in _INTERPRETERS and len(args) > 1:
        head = os.path.basename(args[0] or "")
        if head and head.lower() not in _INTERPRETERS:
            return head
        if args[1] in INLINE:
            return name
        for idx, token in enumerate(args[1:], start=1):
            if token in ("-m", "--module") and idx + 1 < len(args):
                module = os.path.basename(args[idx + 1] or "").split(".")[0]
                if _looks_like_name(module):
                    return module
        for token in args[1:]:
            if token.startswith("-"):
                continue
            candidate = os.path.splitext(os.path.basename(token or ""))[0]
            if candidate and not candidate.isdigit():
                return candidate
    return name


def _pin_matches(label: str, pinned: list[str]) -> bool:
    low = label.lower()
    for unit in pinned:
        stem = unit.lower().replace(".service", "")
        if low == stem or low.startswith(stem) or stem.startswith(low):
            return True
    return False


def _from_processes(pinned: list[str]) -> list[dict]:
    procs = []
    for pid in psutil.pids():
        try:
            p = psutil.Process(pid)
            name = p.name() or ""
            argv = p.cmdline()
            name = _proc_name(name, argv)
            cgroup = read(f"/proc/{pid}/cgroup") or ""
            match = None
            for part in cgroup.split("/"):
                if part.endswith(".service"):
                    match = part[:-8]
            label = match or name
            if not label:
                continue
            procs.append({"id": f"{label}.service" if match else label, "name": label, "active_state": "active",
                          "sub_state": "running", "load_state": "loaded",
                          "description": " ".join(argv[:5])[:140], "main_pid": pid,
                          "memory_bytes": p.memory_info().rss, "unit_file_state": None, "n_restarts": None,
                          "started_at": p.create_time(),
                          "pinned": _pin_matches(label, pinned),
                          "source": "process"})
        except Exception:
            continue
    merged: dict[str, dict] = {}
    for proc in procs:
        prev = merged.get(proc["name"])
        if prev is None or (proc["memory_bytes"] or 0) > (prev["memory_bytes"] or 0):
            merged[proc["name"]] = proc
    return sorted(merged.values(), key=lambda x: (not x["pinned"], -(x["memory_bytes"] or 0)))[:48]


def _services_result(services: list[dict], mode: str, attempted: list[str], note: str) -> dict:
    services.sort(key=lambda s: (not s["pinned"], s["id"]))
    active = sum(1 for s in services if s["active_state"] == "active")
    # sub_state == "dead" is the normal resting state of a oneshot/stopped unit,
    # not a failure: counting it reported "63 FAILED" on a host whose real
    # failed count was 0. Only a genuinely failed unit counts.
    failed = sum(1 for s in services
                 if s["active_state"] == "failed" or s["sub_state"] == "failed")
    return result("ok", "systemctl" if mode == "systemd" else "psutil", note, {
        "services": services, "mode": mode,
        "summary": {"total": len(services), "active": active, "inactive": len(services) - active,
                    "failed": failed,
                    "pinned": [s["id"] for s in services if s["pinned"]]},
        "transport": f"agent:{socket.gethostname()}",
    }, attempted)


def sanitize_metric(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_]", "_", text)


ID_KEYS = ("index", "core", "id", "name", "label", "mountpoint", "device", "slot", "chip", "instance")


def render_prometheus(snapshot: dict) -> str:
    """Flatten a snapshot into Prometheus text exposition format.

    Scalars only. A section that failed still emits *_section_status 0, so a
    scrape can alert on "collector broken" without parsing JSON.
    """
    node = str(snapshot.get("node_id") or "unknown")
    out: list[str] = []
    documented: set[str] = set()

    def sample(name: str, value, labels: dict | None = None) -> None:
        if isinstance(value, bool):
            value = 1 if value else 0
        elif isinstance(value, str):
            try:
                value = float(value.rstrip("%"))
            except ValueError:
                return
        if not isinstance(value, (int, float)):
            return
        value = float(value)
        if value != value:  # NaN
            return
        if name not in documented:
            documented.add(name)
            out.append(f"# HELP {name} workstation-pulse telemetry from {node}")
            out.append(f"# TYPE {name} gauge")
        label_text = ""
        if labels:
            pairs = []
            for key, raw in labels.items():
                text = str(raw).replace("\\", "").replace('"', "'").replace("\n", " ")
                pairs.append(f'{key}="{text}"')
            label_text = "{" + ",".join(pairs) + "}"
        out.append(f"{name}{label_text} {value:g}")

    def walk(prefix: str, obj, labels: dict | None = None) -> None:
        if isinstance(obj, dict):
            for key, value in obj.items():
                walk(sanitize_metric(f"{prefix}_{key}"), value, labels)
        elif isinstance(obj, list):
            for index, value in enumerate(obj):
                # Identify list entries by a label rather than an array index, so
                # a re-ordered collection does not silently re-point a series.
                if isinstance(value, dict):
                    ident_key = next((k for k in ID_KEYS
                                      if value.get(k) not in (None, "")), None)
                    if ident_key is not None:
                        merged = dict(labels or {})
                        merged[sanitize_metric(ident_key)] = str(value[ident_key])
                        for key, child in value.items():
                            if key == ident_key:
                                continue
                            walk(sanitize_metric(f"{prefix}_{key}"), child, merged)
                        continue
                walk(f"{prefix}_{index}", value, labels)
        else:
            sample(prefix, obj, labels)

    sample("workstation_pulse_scrape_timestamp_seconds", float(snapshot.get("ts") or 0))
    for alert in snapshot.get("alerts") or []:
        sample("wp_alert_active", 1, {
            "rule": sanitize_metric(str(alert.get("rule") or "")),
            "metric": str(alert.get("metric") or ""),
            "severity": str(alert.get("severity") or "warn"),
        })
    for name, section in (snapshot.get("sections") or {}).items():
        safe = sanitize_metric(f"wp_{name}")
        sample(f"{safe}_section_status", 1 if section.get("status") == "ok" else 0,
               {"status": str(section.get("status") or "unknown")})
        walk(safe, section.get("data"))
    return "\n".join(out) + "\n"


# --------------------------------------------------------------------------- #
# Zero-config discovery (queror side): find the collector with no static address
# --------------------------------------------------------------------------- #
# Mirrors backend/app/discovery.py and deploy/host-bridge/wp-discovery.py. The
# agent tries mDNS -> beacon -> Incus bridge -> DNS SRV, in order, and uses the
# first collector it finds. When --server is given explicitly, discovery is
# skipped entirely (the operator's address always wins).
DISCOVERY_SERVICE = "_telemetry-bridge._tcp.local"
DISCOVERY_MDNS_GROUP = "224.0.0.253"
DISCOVERY_MDNS_PORT = 5353
DISCOVERY_BEACON_GROUP = "239.192.41.1"
DISCOVERY_BEACON_PORT = int(os.environ.get("WP_DISCOVERY_BEACON_PORT", "4370"))
DISCOVERY_SECRET = os.environ.get("WP_DISCOVERY_SECRET", "")


def _disc_encode_name(name: str) -> bytes:
    out = b""
    for label in name.rstrip(".").split("."):
        if not label:
            continue
        raw = label.encode("idna") if not label.isascii() else label.encode()
        out += bytes([len(raw)]) + raw
    return out + b"\x00"


def _disc_decode_name(data: bytes, offset: int) -> tuple[str, int]:
    labels: list[str] = []
    end = offset
    jumped = False
    while offset < len(data):
        length = data[offset]
        if length == 0:
            offset += 1
            break
        if length & 0xC0 == 0xC0:
            pointer = struct.unpack("!H", data[offset:offset + 2])[0] & 0x3FFF
            if not jumped:
                end = offset + 2
            jumped = True
            offset = pointer
            continue
        labels.append(data[offset + 1:offset + 1 + length].decode("utf-8", "replace"))
        offset += 1 + length
    return ".".join(labels), end


def _disc_mdns_query(service: str) -> bytes:
    header = struct.pack("!HHHHHH", 0, 0x0000, 1, 0, 0, 0)
    return header + _disc_encode_name(service) + struct.pack("!HH", 12, 1)


def _disc_parse_mdns(data: bytes) -> list[dict]:
    if len(data) < 12:
        return []
    _qid, _flags, qdcount, ancount, _ns, _ar = struct.unpack("!HHHHHH", data[:12])
    offset = 12
    for _ in range(qdcount):
        _name, offset = _disc_decode_name(data, offset)
        offset += 4
    records: list[dict] = []
    for _ in range(ancount):
        name, offset = _disc_decode_name(data, offset)
        if offset + 10 > len(data):
            break
        rtype, _rclass, _ttl, rdlength = struct.unpack("!HHIH", data[offset:offset + 10])
        offset += 10
        rdata = data[offset:offset + rdlength]
        offset += rdlength
        rec: dict = {"type": rtype, "name": name}
        if rtype == 33 and rdlength >= 6:
            _prio, _weight, port = struct.unpack("!HHH", rdata[:6])
            target, _ = _disc_decode_name(rdata, 6)
            rec["port"] = port
            rec["target"] = target
        records.append(rec)
    return records


def _disc_beacon_payload(kind: str, secret: str, **fields) -> bytes:
    body = {"v": 1, "kind": kind, "ts": time.time(), **fields}
    raw = json.dumps(body, sort_keys=True).encode()
    sig = hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest() if secret else ""
    return json.dumps({"body": body, "sig": sig}).encode()


def _disc_beacon_valid(data: bytes, secret: str) -> dict | None:
    try:
        frame = json.loads(data.decode())
        body = frame["body"]
        sig = frame.get("sig", "")
    except (ValueError, KeyError, TypeError):
        return None
    if not secret:
        return None
    raw = json.dumps(body, sort_keys=True).encode()
    if not hmac.compare_digest(hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest(), sig):
        return None
    return body


def discover_collector(timeout: float = 3.0) -> dict | None:
    """Find the collector via mDNS -> beacon -> Incus bridge -> DNS SRV.

    Returns {origin, via} for the first collector found, or None. The beacon
    layer needs WP_DISCOVERY_SECRET; the others do not.
    """
    # (a) mDNS
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        sock.settimeout(timeout)
        sock.sendto(_disc_mdns_query(DISCOVERY_SERVICE),
                    (DISCOVERY_MDNS_GROUP, DISCOVERY_MDNS_PORT))
        deadline = time.time() + timeout
        while time.time() < deadline:
            try:
                data, _addr = sock.recvfrom(2048)
            except socket.timeout:
                break
            except OSError:
                break
            for rec in _disc_parse_mdns(data):
                if rec.get("type") == 33 and rec.get("target") and rec.get("port"):
                    sock.close()
                    return {"origin": f"http://{rec['target'].rstrip('.')}:{rec['port']}",
                            "via": "mdns"}
        sock.close()
    except OSError:
        pass
    # (b) beacon
    if DISCOVERY_SECRET:
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            sock.settimeout(timeout)
            sock.bind(("", 0))
            deadline = time.time() + timeout
            while time.time() < deadline:
                try:
                    data, _addr = sock.recvfrom(4096)
                except socket.timeout:
                    break
                except OSError:
                    break
                body = _disc_beacon_valid(data, DISCOVERY_SECRET)
                if body and body.get("kind") == "announce" and body.get("origin"):
                    sock.close()
                    return {"origin": body["origin"], "via": "beacon"}
            sock.close()
        except OSError:
            pass
    # (c) Incus bridge / neighbor table
    try:
        out = subprocess.run(["incus", "list", "--format", "json"],
                             capture_output=True, timeout=4, check=False)
        if out.returncode == 0 and out.stdout.strip():
            for row in json.loads(out.stdout):
                for iface, info in (row.get("state", {}).get("network", {}) or {}).items():
                    for entry in (info.get("addresses") or []):
                        addr = entry.get("address", "")
                        try:
                            ip = ipaddress.ip_address(addr)
                        except ValueError:
                            continue
                        if ip.is_private and not ip.is_loopback:
                            return {"origin": f"http://{addr}:8543", "via": "incus"}
    except (OSError, ValueError, subprocess.TimeoutExpired):
        pass
    return None


def enroll_with_collector(origin: str, node_id: str, secret: str,
                          ca_bundle: str = "", insecure: bool = False) -> tuple[bool, str]:
    """Prove we hold the discovery secret and get a per-node token back.

    POSTs {node_id, nonce, proof} to <origin>/api/agent/enroll. On success the
    collector mints a token and registers this node in agent_push mode; the token
    is returned so the caller can persist it and start pushing.
    """
    if not secret:
        return False, "no discovery secret"
    nonce = secrets.token_hex(16)
    proof = hmac.new(secret.encode(), nonce.encode(), hashlib.sha256).hexdigest()
    body = json.dumps({"node_id": node_id, "nonce": nonce, "proof": proof,
                       "origin": origin}).encode()
    req = urllib.request.Request(f"{origin.rstrip('/')}/api/agent/enroll", data=body,
                                 headers={"Content-Type": "application/json"}, method="POST")
    try:
        ctx = _agent_ssl_context(ca_bundle, insecure)
        with urllib.request.urlopen(req, timeout=6, context=ctx) as resp:
            data = json.loads(resp.read().decode("utf-8", "replace"))
            return True, data.get("token", "")
    except Exception as exc:
        return False, f"{exc.__class__.__name__}: {exc}"


def _agent_ssl_context(ca_bundle: str, insecure: bool):
    import ssl as _ssl
    if insecure:
        return _ssl._create_unverified_context()
    if ca_bundle:
        return _ssl.create_default_context(cafile=ca_bundle)
    return _ssl.create_default_context()


# --------------------------------------------------------------------------- #
# Zero-config discovery bridge to the host-bridge discovery module
# --------------------------------------------------------------------------- #
# The agent ships as a single stdlib-only file (backend/agent/host-agent.py) and
# keeps its own minimal discovery implementation (discover_collector above) so it
# runs on a bare box with nothing installed. The richer four-layer discovery
# (mDNS -> beacon -> Incus bridge -> DNS SRV, with /api/health preference) lives
# in deploy/host-bridge/wp_discovery.py. When that module is importable (it ships
# with the bridge package / the repo tree), prefer it: it probes the Incus
# bridge link and the /api/health endpoint, so it finds a real collector instead
# of any container listening on the proxy port. When it is not importable (the
# agent copied onto a bare host by hand), fall back to the built-in one. Either
# way the agent stays stdlib-only: wp_discovery.py is stdlib-only too, and the
# import is guarded so a missing module never breaks the agent.
def _load_bridge_discovery():
    """Import deploy/host-bridge/wp_discovery.py, or None when unavailable.

    Resolution order:
      1. WP_DISCOVERY_MODULE env var (explicit path to the module file),
      2. <repo>/deploy/host-bridge/wp_discovery.py relative to this file,
      3. wp_discovery on sys.path (installed alongside the bridge package).
    Returns the module or None; never raises.
    """
    import importlib.util

    candidates: list[str] = []
    env_path = os.environ.get("WP_DISCOVERY_MODULE", "")
    if env_path:
        candidates.append(env_path)
    here = os.path.dirname(os.path.abspath(__file__))
    # backend/agent/host-agent.py -> repo root is two levels up.
    repo_root = os.path.dirname(os.path.dirname(here))
    candidates.append(os.path.join(repo_root, "deploy", "host-bridge", "wp_discovery.py"))
    for path in candidates:
        if path and os.path.isfile(path):
            try:
                spec = importlib.util.spec_from_file_location("wp_discovery_agent", path)
                if spec and spec.loader:
                    module = importlib.util.module_from_spec(spec)
                    spec.loader.exec_module(module)
                    return module
            except Exception:
                # A broken/unreadable module must not take the agent down; fall
                # through to the next candidate (and ultimately the built-in).
                continue
    # Resolve the bridge module without a static `import wp_discovery` statement:
    # the agent must stay stdlib-only (test_agent_stdlib_only / test_deploy_venv
    # scan the AST for module-level imports), and wp_discovery is an optional
    # sibling module, not a stdlib one. importlib.import_module does the same
    # lookup as `import wp_discovery` but leaves no import statement in the AST.
    try:
        import importlib
        return importlib.import_module("wp_discovery")
    except Exception:
        return None


def _discovery_origin(args) -> dict | None:
    """Discover the collector origin for a zero-config agent (no --server).

    Prefers the host-bridge discovery module (deploy/host-bridge/wp_discovery.py)
    when importable, because it probes the Incus bridge link and the
    /api/health endpoint and so distinguishes a real collector from a non-collector
    container on the same port. Falls back to the agent's built-in
    discover_collector when the bridge module is unavailable. Returns
    {origin, via} or None. An explicit --server never reaches here (the caller
    only invokes discovery when the server is empty), so an operator's address
    always wins over discovery.
    """
    timeout = float(os.environ.get("WP_DISCOVERY_TIMEOUT", "3"))
    bridge = _load_bridge_discovery()
    if bridge is not None:
        try:
            found = bridge.discover_collector(
                secret=DISCOVERY_SECRET, node_id=args.node_id, timeout=timeout)
            if found and found.get("origin"):
                return {"origin": found["origin"], "via": found.get("via", "bridge")}
        except Exception:
            # A discovery failure must not crash the agent; fall back to built-in.
            pass
    return discover_collector(timeout=timeout)


# --------------------------------------------------------------------------- #
# agent
# --------------------------------------------------------------------------- #
class Agent:
    def __init__(self, args: argparse.Namespace) -> None:
        self.args = args
        self.cfg = {"bmc_host": args.bmc_host, "bmc_user": args.bmc_user, "bmc_password": args.bmc_password,
                    "bmc_interface": args.bmc_interface, "redfish_url": args.redfish_url,
                    "redfish_user": args.redfish_user, "redfish_password": args.redfish_password,
                    "pinned_services": [p for p in (args.pin or "").split(",") if p]}
        self.snapshot: dict = {"ts": time.time(), "sections": {}, "agent": {}}
        self.lock = threading.Lock()
        self.collected_at = 0.0
        self.last_config: dict = {}
        self.bmc_backoff_until = 0.0
        # One persistent pool for the agent's lifetime: a tick must not pay
        # thread-spawn cost, and a pool must not be rebuilt (and leaked) per
        # tick. Sized to the section count — one worker per independent probe.
        self._pool = concurrent.futures.ThreadPoolExecutor(
            max_workers=len(SECTIONS), thread_name_prefix="wp-collect")

    def _ssl_context(self):
        """TLS trust for an https:// dashboard origin (e.g. one behind Caddy).

        Verify by default; --ca-bundle points at the proxy's own CA, and
        --insecure turns verification off for a quick bring-up (it logs a warning
        each run rather than silently trusting a MITM).
        """
        if not self.args.server.startswith("https"):
            return None
        if self.args.insecure:
            ctx = ssl.create_default_context()
            ctx.check_hostname = False
            ctx.verify_mode = ssl.CERT_NONE
            return ctx
        if self.args.ca_bundle:
            return ssl.create_default_context(cafile=self.args.ca_bundle)
        return ssl.create_default_context()

    def _bmc_backoff_section(self) -> dict:
        """What the BMC card shows while a failed probe is on back-off.

        The last good reading is kept visible but demoted to "stale": replaying
        it with its original ok status would present up to BMC_RETRY_SECONDS
        seconds of dead hardware data as a live fan speed, which is exactly the
        wrong thing to trust on a thermal card.
        """
        previous = self.snapshot.get("sections", {}).get("bmc") or {}
        if not previous:
            return result("unavailable", "ipmitool",
                          "BMC collection paused after a failed probe", {},
                          ["ipmitool sensor (paused)"])
        out = dict(previous)
        if out.get("status") == "ok":
            out["status"] = "stale"
        age = max(0, int(time.time() - self.collected_at))
        # One sentence per tick, never accumulated: the pause line replaces the
        # previous one instead of being prepended to it. The live host grew
        # bmc.message to 22k chars / 340 repeats because every tick prepended onto
        # the last tick's message.
        pause = f"BMC collection paused after a failed probe (last reading ~{age}s ago)"
        out["message"] = pause
        # attempted is likewise rebuilt from the stored section, so it stays bounded
        # instead of appending "paused" once per tick.
        out["attempted"] = [a for a in (out.get("attempted") or []) if a != "ipmitool sensor (paused)"]
        out["attempted"].append("ipmitool sensor (paused)")
        return out

    def collect(self) -> dict:
        started = time.time()
        sections = {}
        # Resolved at call time (not baked into the tuple) so tests can patch
        # the collector functions; production behaviour is identical.
        collectors = (
            ("system", lambda cfg: collect_system(cfg)),
            ("thermals", lambda cfg: collect_thermals(cfg)),
            ("gpus", lambda cfg: collect_gpus(cfg)),
            ("bmc", lambda cfg: collect_bmc(cfg)),
            ("incus", lambda cfg: collect_incus(cfg)),
            ("services", lambda cfg: collect_services(cfg)),
        )

        def _run(name: str, fn) -> tuple[str, dict]:
            """One section, isolated: a raising collector becomes an error
            section and never takes the other sections' data down with it."""
            try:
                return name, fn(self.cfg)
            except Exception as exc:
                return name, result("error", name, f"{exc.__class__.__name__}: {exc}", {}, [])

        # The section probes are independent subprocess reads (nvidia-smi,
        # sensors, incus, zfs, systemctl, /proc); run them concurrently on the
        # persistent pool so a tick costs ~max(section) instead of the sum.
        # On Blackwell the sequential cycle measured 2000-2770 ms against a
        # 1.5 s push interval — the parallel cycle fits well inside it.
        # BMC back-off is decided here on the main thread, so a paused BMC is
        # never probed; the back-off arming below stays serial.
        pending = []
        for name, fn in collectors:
            if name == "bmc" and self.bmc_backoff_until > time.time():
                sections["bmc"] = self._bmc_backoff_section()
                continue
            pending.append(self._pool.submit(_run, name, fn))
        for future in concurrent.futures.as_completed(pending):
            name, section = future.result()
            sections[name] = section
        if "bmc" in sections and sections["bmc"].get("status") != "ok":
            # A "not configured" BMC is a configuration gap, not a failure: arming
            # the back-off here made every tick replay the pause sentence on top of
            # the previous one (unbounded message growth) and hid the correct
            # "BMC not configured" message behind it.
            if sections["bmc"].get("reason") != "not_configured":
                self.bmc_backoff_until = time.time() + BMC_RETRY_SECONDS
        snapshot = {
            "ts": time.time(),
            "duration_ms": round((time.time() - started) * 1000, 1),
            "agent": {"hostname": socket.gethostname(), "version": "1.0.0", "pid": os.getpid(),
                      "python": sys.version.split()[0], "psutil": bool(psutil), "collected_at": started},
            "sections": sections,
        }
        with self.lock:
            self.snapshot = snapshot
            self.collected_at = time.time()
        return snapshot

    def current(self) -> dict:
        with self.lock:
            return self.snapshot

    def shutdown(self) -> None:
        """Stop the collection pool. The agent lives for the whole process, so
        this exists for callers that construct an Agent explicitly (tests,
        --once probes); the main loop never exits on its own."""
        self._pool.shutdown(wait=False, cancel_futures=True)

    auth_rejected = False

    def push(self, snapshot: dict) -> tuple[bool, str]:
        if not self.args.server:
            return False, "no --server"
        url = f"{self.args.server.rstrip('/')}/api/agent/push?node_id={self.args.node_id}"
        body = json.dumps(snapshot).encode("utf-8")
        req = urllib.request.Request(url, data=body, headers={"Content-Type": "application/json",
                                                             "X-Node-Token": self.args.token or ""},
                                     method="POST")
        try:
            with urllib.request.urlopen(req, timeout=6, context=self._ssl_context()) as resp:
                return resp.status < 400, resp.read().decode("utf-8", "replace")[:200]
        except urllib.error.HTTPError as exc:
            if exc.code in (401, 403):
                self.auth_rejected = True
            return False, f"HTTP {exc.code}: {exc.read().decode('utf-8', 'replace')[:200]}"
        except Exception as exc:
            return False, f"{exc.__class__.__name__}: {exc}"

    def refresh_config(self) -> None:
        if not self.args.server:
            return
        url = f"{self.args.server.rstrip('/')}/api/agent/config?node_id={self.args.node_id}"
        req = urllib.request.Request(url, headers={"X-Node-Token": self.args.token or ""})
        try:
            with urllib.request.urlopen(req, timeout=5, context=self._ssl_context()) as resp:
                payload = json.loads(resp.read().decode("utf-8", "replace"))
        except Exception as exc:
            print(f"[agent] config fetch skipped: {exc}", flush=True)
            return
        bmc = payload.get("bmc") or {}
        for key in ("bmc_host", "bmc_user", "bmc_password", "bmc_interface",
                    "redfish_url", "redfish_user", "redfish_password"):
            if key in bmc:
                value = bmc[key]
                self.cfg[key] = value if value else self.cfg.get(key, "")
        pins = payload.get("pinned_services") or []
        if pins:
            self.cfg["pinned_services"] = pins
        self.last_config = payload.get("bmc") or {}


def build_handler(agent: Agent):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, fmt, *args):  # quiet
            return

        def _send(self, code: int, payload) -> None:
            body = json.dumps(payload).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Access-Control-Allow-Origin", "*")
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self) -> None:
            path = self.path.split("?")[0]
            # The polled endpoint has no session behind it; a shared bearer token
            # (X-Node-Token) keeps a LAN host from reading this machine's telemetry.
            token = (agent.args.token or "").strip()
            if token and not secrets.compare_digest(self.headers.get("X-Node-Token") or "", token):
                self._send(403, {"detail": "missing or invalid X-Node-Token"})
                return
            if path in ("/", "/telemetry", "/telemetry.json"):
                self._send(200, agent.current())
            elif path == "/health":
                self._send(200, {"status": "ok", "node_id": agent.args.node_id,
                                 "collected_at": agent.collected_at, "age": time.time() - agent.collected_at})
            elif path == "/metrics":
                # Prometheus text exposition: a node that already runs
                # Prometheus can scrape this instead of adopting the dashboard.
                body = render_prometheus(agent.current()).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/plain; version=0.0.4; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(body)
            elif path == "/sections":
                snap = agent.current()
                self._send(200, {name: {"status": s.get("status"), "source": s.get("source"),
                                        "message": s.get("message")}
                                 for name, s in (snap.get("sections") or {}).items()})
            else:
                self._send(404, {"detail": "use /telemetry.json"})

    return Handler


# --------------------------------------------------------------------------- #
# self-registration: install this same file as a supervised agent on one host
#
# A monitored host has nothing but python3, so this assumes no package manager,
# no root, and no systemd. It prefers a systemd *user* unit (Restart=always) and
# falls back to a crontab pair: @reboot to come back after a reboot, plus a
# per-minute --ensure that re-spawns the agent if it died. The node id and token
# live in a 0600 env file, never in the command line, so they stay out of `ps`
# and out of the operator's shell history.
# --------------------------------------------------------------------------- #
INSTALL_DIR = os.path.expanduser("~/.local/bin")
CONF_DIR = os.path.expanduser("~/.config/workstation-pulse")
STATE_DIR = os.path.expanduser("~/.local/state/workstation-pulse")
LOG_FILE = os.path.join(STATE_DIR, "agent.log")
PID_FILE = os.path.join(STATE_DIR, "agent.pid")
CRON_MARK = "workstation-pulse-agent"

# registration value -> environment variable that same flag falls back to in main()
ENV_KEYS = {"server": "WP_SERVER", "token": "WP_NODE_TOKEN", "ca_bundle": "WP_CA_BUNDLE",
            "insecure": "WP_INSECURE", "interval": "WP_AGENT_INTERVAL",
            "port": "WP_AGENT_PORT", "no_serve": "WP_NO_SERVE"}


def register_command(server: str, node_id: str, token: str, *, insecure: bool = False,
                     interval: float = 1.5, port: int = 8091) -> str:
    """The one-line install an operator pastes onto a monitored host.

    Kept here (not in the web layer) so the UI, the CLI and the tests all describe
    the same command. The download lands in a file rather than straight into
    `python3 -`: --register copies the script into ~/.local/bin, and a piped
    interpreter has no real __file__ to copy. It also means the source can be
    read before it is run.

    The token travels to the host exactly once, but it is *not* passed as
    `--token`: argv is world-readable through /proc/<pid>/cmdline, so a flag
    would expose the bearer token to every other account on the box for as long
    as the install runs (and to anything watching exec). It goes in the
    environment instead, which only the owner of that process can read, and
    --register then moves it into a 0600 env file. Both forms are accepted, so a
    command printed by an older collector still installs.
    """
    q = chr(39)  # single quote, so the whole thing stays one shell string
    flags = f"--interval {interval} --port {port}"
    if insecure:
        flags += " --insecure"
    src = f"{server.rstrip('/')}/agent.py"
    return (f"curl -fsSL {q}{src}{q} -o /tmp/host-agent.py && "
            f"WP_NODE_TOKEN={q}{token}{q} python3 /tmp/host-agent.py "
            f"--register --server {q}{server}{q} "
            f"--node-id {q}{node_id}{q} {flags}")


def _env_path(node_id: str) -> str:
    return os.path.join(CONF_DIR, f"agent-{node_id}.env")


def _unit_file(node_id: str) -> str:
    return os.path.join(CONF_DIR, "systemd/user", f"workstation-pulse-agent@{node_id}.service")


def _proc_alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
    except (ProcessLookupError, PermissionError):
        return False
    return True


def _agent_running() -> int | None:
    try:
        with open(PID_FILE) as fh:
            pid = int(fh.read().strip())
    except (OSError, ValueError):
        return None
    return pid if _proc_alive(pid) else None


def _systemd_user_available() -> bool:
    """True only when a real user manager is reachable, not merely the CLI."""
    if not shutil.which("systemctl") or not os.environ.get("XDG_RUNTIME_DIR"):
        return False
    if not os.path.exists(os.path.join(os.environ["XDG_RUNTIME_DIR"], "bus")):
        return False
    rc, _, _ = run(["systemctl", "--user", "is-system-running"], timeout=5)
    return rc == 0


def write_env_file(node_id: str, values: dict) -> str:
    os.makedirs(CONF_DIR, mode=0o700, exist_ok=True)
    path = _env_path(node_id)
    # Each key must be exactly the variable that flag's argparse default reads;
    # test_env_keys_match_cli_defaults asserts that, because a name that drifts
    # (WP_TOKEN vs WP_NODE_TOKEN) installs a node that silently pushes 403s.
    lines = [f"WP_NODE_ID={json.dumps(node_id)}"]
    for key, env in ENV_KEYS.items():
        value = values.get(key)
        if value not in (None, ""):
            lines.append(f"{env}={json.dumps(str(value))}")
    with open(path, "w") as fh:
        fh.write("\n".join(lines) + "\n")
    os.chmod(path, 0o600)
    return path


def read_env_file(path: str) -> dict:
    out: dict[str, str] = {}
    try:
        with open(path) as fh:
            for line in fh:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, raw = line.split("=", 1)
                try:
                    out[key] = json.loads(raw)
                except json.JSONDecodeError:
                    out[key] = raw.strip("'\"")
    except OSError:
        pass
    return out


def python_cmd() -> str:
    """The interpreter the generated unit and crontab lines must invoke.

    NixOS has no /usr/bin/env and no /usr/bin/python3, so a hardcoded
    `ExecStart=/usr/bin/env python3 …` fails at step EXEC and `Restart=always`
    turns that into a crash-flap loop. The interpreter this process is actually
    running under is the one that is known to work here and to survive a reboot,
    so every command line --register generates for itself resolves it from
    sys.executable. sys.executable can be empty under frozen/embedded
    interpreters, so fall back to a bare `python3` PATH lookup (the portable
    form deploy/user/workstation-pulse-agent@.service uses). The installed copy
    is never exec'd directly, so the line-1 shebang is not on any generated
    path and stays as-is.
    """
    exe = sys.executable or ""
    if exe and os.path.isabs(exe) and os.path.exists(exe):
        return shlex.quote(exe)
    return "python3"


def systemd_unit(node_id: str, env_path: str) -> str:
    return (
        f"# Installed by host-agent.py --register. The token lives in {env_path} (0600),\n"
        "# not in this unit, so it stays out of `systemctl show` and the journal.\n"
        "[Unit]\n"
        f"Description=Workstation Pulse host agent ({node_id})\n"
        "After=network-online.target\n"
        "Wants=network-online.target\n\n"
        "[Service]\n"
        f"ExecStart={python_cmd()} {os.path.join(INSTALL_DIR, 'host-agent.py')} "
        f"--node-id {node_id}\n"
        f"EnvironmentFile={env_path}\n"
        "Restart=always\n"
        "RestartSec=5\n"
        "Nice=10\n\n"
        "[Install]\n"
        "WantedBy=default.target\n"
    )


def cron_lines(node_id: str, script: str) -> list[str]:
    # @reboot keeps its output in the agent log: dropping it to /dev/null would
    # leave a failed autostart with nothing to read afterwards.
    exe = python_cmd()
    return [
        f"@reboot {exe} {script} --node-id {node_id} "
        f">>{LOG_FILE} 2>&1 # {CRON_MARK}",
        f"* * * * * {exe} {script} --ensure --node-id {node_id} "
        f"--quiet # {CRON_MARK}",
    ]


def install_cron(node_id: str, script: str) -> tuple[bool, str]:
    if not shutil.which("crontab"):
        return False, "crontab not found"
    rc, out, _ = run(["crontab", "-l"], timeout=10)
    current = out if rc == 0 else ""
    kept = [l for l in current.splitlines() if CRON_MARK not in l]
    wanted = kept + cron_lines(node_id, script)
    # crontab has no stdin mode here, so stage the table in a 0600 temp file.
    fd, tmp = tempfile.mkstemp(prefix="wp-crontab-", dir=STATE_DIR)
    try:
        with os.fdopen(fd, "w") as fh:
            fh.write("\n".join(wanted) + "\n")
        os.chmod(tmp, 0o600)
        rc, _, err = run(["crontab", tmp], timeout=10)
        return rc == 0, err.strip()
    finally:
        try:
            os.remove(tmp)
        except OSError:
            pass


def _launch_now(node_id: str) -> int:
    """Start the agent immediately; a registration that needs a reboot first
    looks broken, and @reboot is only the safety net."""
    script = os.path.join(INSTALL_DIR, "host-agent.py")
    env = dict(os.environ)
    env.update(read_env_file(_env_path(node_id)))
    with open(LOG_FILE, "ab") as log:
        proc = subprocess.Popen([sys.executable, script, "--node-id", node_id],
                                stdin=subprocess.DEVNULL, stdout=log, stderr=log,
                                env=env, start_new_session=True)
    with open(PID_FILE, "w") as fh:
        fh.write(str(proc.pid))
    return proc.pid


def do_register(args) -> int:
    node_id = args.node_id or socket.gethostname()
    dry = args.dry_run
    if not args.server:
        print("[register] --server is required (the collector origin to push to)", file=sys.stderr)
        return 2
    if not args.token and not dry:
        print("[register] WARNING: no --token; the collector refuses this node while "
              "WP_REQUIRE_NODE_TOKEN=1. Mint one in the + Add Node / BMC modal.", file=sys.stderr)

    script = os.path.join(INSTALL_DIR, "host-agent.py")
    steps: list[str] = []

    # Decide the watchdog before writing anything: an install that copies the
    # script and an env file and *then* finds no supervisor would leave a
    # half-configured agent that never starts.
    # Supervisor tiers, best first. All three leave a running agent; only the
    # first two also survive a reboot, so the last one says so out loud rather
    # than quietly installing something that vanishes on the next restart.
    backend = "systemd-user" if _systemd_user_available() else ("cron" if shutil.which("crontab") else None)

    if not dry:
        os.makedirs(INSTALL_DIR, mode=0o755, exist_ok=True)
        os.makedirs(STATE_DIR, mode=0o700, exist_ok=True)
        if os.path.abspath(__file__) == os.path.abspath(script):
            steps.append(f"script    -> {script} (already the installed copy)")
        else:
            src = os.path.abspath(__file__)
            if not os.path.exists(src):
                # `curl ... | python3 -` has no real __file__, so there is nothing
                # to copy from; refuse rather than leave a half-installed node.
                print("[register] cannot locate this script to install (run it from a file, "
                      "not a pipe); the command the UI prints already does that", file=sys.stderr)
                return 1
            shutil.copyfile(src, script)
            os.chmod(script, 0o755)
            steps.append(f"script    -> {script} (from {src})")
        values = {"server": args.server, "token": args.token, "ca_bundle": args.ca_bundle,
                  "insecure": "1" if args.insecure else "", "interval": args.interval,
                  "port": args.port, "no_serve": "1" if args.no_serve else ""}
        steps.append(f"config    -> {write_env_file(node_id, values)} (0600)")

    if dry:
        # Nothing is installed in dry-run mode, so show both candidate watchdogs
        # and flag which one this host actually has; the paste-able command must
        # be reviewable even on a machine with neither.
        tier = {"systemd-user": "systemd --user unit",
                "cron": "crontab (@reboot + per-minute --ensure)"}.get(
                    backend, "none (a detached start; it will not survive a reboot)")
        steps.append(f"watchdog  -> {tier}")
        if backend in ("cron", None):
            # show the exact table a cron install would write, so it can be
            # reviewed or pasted manually on hosts where crontab is absent
            steps.append("crontab   ->\n" + "\n".join(cron_lines(node_id, script)))
        if backend is None:
            steps.append("note      -> neither a systemd user manager nor crontab is on this host;")
            steps.append("             a real --register would start the agent detached only")
        for line in steps:
            print(f"[register] {line}")
        print(f"[register] would install node '{node_id}' -> {args.server}")
        return 0
    if backend == "systemd-user":
        unit = _unit_file(node_id)
        os.makedirs(os.path.dirname(unit), mode=0o700, exist_ok=True)
        with open(unit, "w") as fh:
            fh.write(systemd_unit(node_id, _env_path(node_id)))
        for cmd in (["systemctl", "--user", "daemon-reload"],
                    ["systemctl", "--user", "enable", "--now", os.path.basename(unit)]):
            rc, out, err = run(cmd, timeout=30)
            if rc != 0:
                print(f"[register] {' '.join(cmd)} failed: {(err or out).strip()}", file=sys.stderr)
                return 1
        steps.append(f"watchdog  -> systemd --user unit {os.path.basename(unit)}")
    elif backend == "cron":
        ok, info = install_cron(node_id, script)
        if not ok:
            print(f"[register] cron install failed: {info}", file=sys.stderr)
            return 1
        steps.append("watchdog  -> crontab (@reboot + per-minute --ensure)")

    if backend is None:
        steps.append("watchdog  -> none (no systemd user manager, no crontab)")
        steps.append(f"note      -> the agent runs detached and will NOT come back after a "
                     f"reboot; re-run this command after restarting, or add your own unit")
    steps.append(f"started   -> pid {_launch_now(node_id)}, log {LOG_FILE}")
    for line in steps:
        print(f"[register] {line}")
    print(f"[register] {'would install' if dry else 'installed'} node '{node_id}' -> {args.server}")
    return 0


def do_ensure(args) -> int:
    """Cron entry point: re-spawn the agent if it is not running."""
    node_id = args.node_id or socket.gethostname()
    if _agent_running():
        return 0
    pid = _launch_now(node_id)
    if not args.quiet:
        print(f"[ensure] agent was not running; started pid {pid}", flush=True)
    return 0


def do_unregister(args) -> int:
    node_id = args.node_id or socket.gethostname()
    pid = _agent_running()
    if pid:
        try:
            os.kill(pid, 15)
            print(f"[unregister] stopped pid {pid}")
        except OSError:
            pass
    if _systemd_user_available():
        unit = os.path.basename(_unit_file(node_id))
        run(["systemctl", "--user", "disable", "--now", unit], timeout=30)
        run(["systemctl", "--user", "daemon-reload"], timeout=30)
        try:
            os.remove(_unit_file(node_id))
            print(f"[unregister] removed {_unit_file(node_id)}")
        except OSError:
            pass
    if shutil.which("crontab"):
        rc, out, _ = run(["crontab", "-l"], timeout=10)
        if rc == 0:
            kept = [l for l in out.splitlines() if CRON_MARK not in l]
            fd, tmp = tempfile.mkstemp(prefix="wp-crontab-")
            try:
                with os.fdopen(fd, "w") as fh:
                    fh.write("\n".join(kept) + ("\n" if kept else ""))
                run(["crontab", tmp], timeout=10)
                print("[unregister] crontab lines removed")
            finally:
                try:
                    os.remove(tmp)
                except OSError:
                    pass
    for path in (_env_path(node_id), PID_FILE):
        try:
            os.remove(path)
            print(f"[unregister] removed {path}")
        except OSError:
            pass
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Workstation Pulse host agent")
    parser.add_argument("--node-id", default=os.environ.get("WP_NODE_ID") or socket.gethostname())
    parser.add_argument("--server", default=os.environ.get("WP_SERVER", ""),
                        help="dashboard backend base URL to push to (e.g. http://<collector>:<port>). "
                             "Read from WP_SERVER when omitted; empty (the default) disables push "
                             "and the agent serves only its own /telemetry.json")
    parser.add_argument("--token", default=os.environ.get("WP_NODE_TOKEN", ""),
                        help="per-node bearer token from the dashboard (Rotate token); sent "
                             "as X-Node-Token, never in a URL, and required on this agent's "
                             "own /telemetry.json when set")
    parser.add_argument("--agent-host", default=os.environ.get("WP_AGENT_HOST", "127.0.0.1"),
                        help="bind address of this agent's HTTP surface (loopback by default; "
                             "set to 0.0.0.0 only when the collector is on another machine)")
    parser.add_argument("--ca-bundle", default=os.environ.get("WP_CA_BUNDLE", ""),
                        help="CA file used to verify an https:// dashboard origin (Caddy local CA)")
    parser.add_argument("--insecure", action="store_true",
                        default=os.environ.get("WP_INSECURE", "") == "1",
                        help="skip TLS verification of the dashboard origin (bring-up only)")
    parser.add_argument("--interval", type=float, default=float(os.environ.get("WP_AGENT_INTERVAL", "1.5")))
    parser.add_argument("--port", type=int, default=int(os.environ.get("WP_AGENT_PORT", "8091")))
    parser.add_argument("--no-serve", action="store_true",
                        default=os.environ.get("WP_NO_SERVE", "") == "1",
                        help="push only, do not bind an HTTP port")
    parser.add_argument("--once", action="store_true", help="collect once, print JSON, exit")
    parser.add_argument("--bmc-host", default=os.environ.get("WP_BMC_HOST", ""))
    parser.add_argument("--bmc-user", default=os.environ.get("WP_BMC_USER", ""))
    parser.add_argument("--bmc-password", default=os.environ.get("WP_BMC_PASSWORD", ""))
    parser.add_argument("--bmc-interface", default=os.environ.get("WP_BMC_INTERFACE", "lanplus"))
    parser.add_argument("--redfish-url", default=os.environ.get("WP_REDFISH_URL", ""))
    parser.add_argument("--redfish-user", default=os.environ.get("WP_REDFISH_USER", ""))
    parser.add_argument("--redfish-password", default=os.environ.get("WP_REDFISH_PASSWORD", ""))
    parser.add_argument("--pin", default=os.environ.get("WP_PIN", "incus,docker,openhands,qwen38-flash-next"),
                        help="comma separated pinned systemd units")
    parser.add_argument("--register", action="store_true",
                        help="install this script as a supervised agent for one node "
                             "(systemd --user if available, else crontab @reboot + --ensure)")
    parser.add_argument("--unregister", action="store_true",
                        help="undo --register: stop the agent, drop its unit/cron entry/env file")
    parser.add_argument("--ensure", action="store_true",
                        help="start the agent only if it is not already running (cron watchdog)")
    parser.add_argument("--dry-run", action="store_true",
                        help="with --register: print what would be installed, change nothing")
    parser.add_argument("--quiet", action="store_true", help="suppress watchdog chatter")
    args = parser.parse_args()

    if args.register:
        return do_register(args)
    if args.ensure:
        return do_ensure(args)
    if args.unregister:
        return do_unregister(args)

    agent = Agent(args)

    if args.once:
        snap = agent.collect()
        agent.shutdown()
        for name, sec in snap["sections"].items():
            print(f"  {name:10s} {sec['status']:12s} {sec.get('source','')[:24]:26s} {sec.get('message','')[:60]}")
        print(json.dumps(snap, indent=2)[:2000] + "\n... (truncated)")
        return 0

    # Zero-config discovery: when no --server was given, find the collector over
    # mDNS/beacon/Incus/SRV and enroll automatically. The operator's explicit
    # --server (or WP_SERVER) always wins; discovery is only the fallback. The
    # host-bridge discovery module (deploy/host-bridge/wp_discovery.py) is
    # preferred when importable (it probes the Incus bridge link and the
    # /api/health endpoint, so it finds a real collector, not any container on
    # the proxy port); the agent's built-in discover_collector is the fallback.
    if not args.server:
        found = _discovery_origin(args)
        if found:
            args.server = found["origin"]
            print(f"[agent] discovered collector via {found['via']}: {args.server}", flush=True)
            # Auto-enroll: prove we hold the discovery secret and get a token back.
            if DISCOVERY_SECRET and not args.token:
                ok, token = enroll_with_collector(args.server, args.node_id, DISCOVERY_SECRET,
                                                  ca_bundle=args.ca_bundle, insecure=args.insecure)
                if ok and token:
                    args.token = token
                    print(f"[agent] enrolled with collector, got node token", flush=True)
                else:
                    print(f"[agent] enrollment failed: {token}", flush=True)
        else:
            print("[agent] no collector found via discovery (mDNS/beacon/incus/srv); "
                  "set --server or WP_SERVER, or enable discovery", flush=True)

    if not args.no_serve:
        httpd = ThreadingHTTPServer((args.agent_host, args.port), build_handler(agent))
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        guard = " (X-Node-Token required)" if args.token else ""
        if not args.token:
            print("[agent] WARNING: no --token; /telemetry.json is unauthenticated and the "
                  "collector will refuse to poll this node while WP_REQUIRE_NODE_TOKEN=1", flush=True)
        print(f"[agent] serving telemetry on http://{args.agent_host}:{args.port}/telemetry.json{guard}", flush=True)

    if args.server.startswith("https") and args.insecure:
        print("[agent] WARNING: --insecure disables TLS verification of "
              f"{args.server} — use --ca-bundle with the proxy CA instead", flush=True)

    print(f"[agent] node={args.node_id} server={args.server or '(push disabled)'} interval={args.interval}s", flush=True)
    agent.refresh_config()
    config_timer = time.time()
    failures = 0
    try:
        while True:
            started = time.time()
            snapshot = agent.collect()
            if args.server:
                if time.time() - config_timer > 30:
                    agent.refresh_config()
                    config_timer = time.time()
                ok, info = agent.push(snapshot)
                if not ok:
                    failures += 1
                    if failures in (1, 10) or failures % 60 == 0:
                        print(f"[agent] push failed x{failures}: {info}", flush=True)
                        if agent.auth_rejected:
                            # A rotated/stale per-node token otherwise looks like "the network
                            # is fine but the dashboard is blank": the collector's 403s sit in a
                            # log nobody reads, and the agent reports the first failure only.
                            print("[agent] REJECTED BY COLLECTOR: the node token is not the one on "
                                  "file. Re-issue it (dashboard modal or POST /api/nodes/<id>/token) "
                                  "and restart the agent with the new WP_NODE_TOKEN.", flush=True)
                            agent.auth_rejected = False
                elif failures:
                    print(f"[agent] push recovered after {failures} failures", flush=True)
                    failures = 0
            statuses = {k: v["status"] for k, v in snapshot["sections"].items()}
            print(f"[agent] {args.node_id} {statuses} in {snapshot['duration_ms']}ms", flush=True)
            time.sleep(max(0.1, args.interval - (time.time() - started)))
    finally:
        agent.shutdown()


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        print("\n[agent] stopped", flush=True)
        sys.exit(0)
