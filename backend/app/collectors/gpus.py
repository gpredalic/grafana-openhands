"""GPU telemetry.

Primary source is `nvidia-smi --query-gpu=...` exactly as specified. When the
CLI is absent but the kernel driver is loaded, we fall back to NVML via
`nvidia-ml-py`, and finally to whatever `/proc/driver/nvidia` exposes so the
card reports identity plus an honest "no counters" message.
"""
from __future__ import annotations

import os
import re
import shutil

from .shell import ERROR, OK, UNAVAILABLE, CollectorResult, classify_failure

QUERY = "index,name,temperature.gpu,utilization.gpu,memory.used,memory.total,power.draw,fan.speed"
CSV_CMD = [
    "nvidia-smi",
    f"--query-gpu={QUERY}",
    "--format=csv,noheader,nounits",
]
FULL_CMD = [
    "nvidia-smi",
    f"--query-gpu=index,name,uuid,temperature.gpu,temperature.memory,utilization.gpu,"
    f"utilization.memory,memory.used,memory.total,power.draw,power.limit,fan.speed,"
    f"clocks.sm,clocks.max.sm,pcie.link.gen.current,pcie.link.width.current,"
    f"fan.speed,driver_version",
    "--format=csv,noheader,nounits",
]
PROC_CMD = ["nvidia-smi", "--query-compute-apps=gpu_uuid,pid,used_memory,process_name",
            "--format=csv,noheader,nounits"]


def _f(value: str) -> float | None:
    value = (value or "").strip()
    if not value or value.lower() in ("n/a", "not supported", "[not supported]"):
        return None
    try:
        return float(value)
    except ValueError:
        return None


def _parse_csv(row: str, fields: list[str]) -> dict:
    parts = [p.strip() for p in row.split(",")]
    return dict(zip(fields, parts))


def _from_smi(out: str) -> list[dict]:
    simple = ["index", "name", "temp", "util", "mem_used", "mem_total", "power", "fan"]
    gpus = []
    for line in out.strip().splitlines():
        if not line.strip():
            continue
        row = _parse_csv(line, simple)
        name = row.get("name", "GPU")
        idx = row.get("index", str(len(gpus)))
        gpus.append(
            {
                "index": int(idx) if str(idx).isdigit() else len(gpus),
                "name": name,
                "temp_c": _f(row.get("temp")),
                "util_percent": _f(row.get("util")),
                "mem_used_mib": _f(row.get("mem_used")),
                "mem_total_mib": _f(row.get("mem_total")),
                "power_w": _f(row.get("power")),
                "fan_percent": _f(row.get("fan")),
                "source": "nvidia-smi",
            }
        )
    return gpus


def _parse_smi(out: str) -> list[dict]:
    fields = [
        "index", "name", "uuid", "temp", "mem_temp", "util", "mem_util", "mem_used",
        "mem_total", "power", "power_limit", "fan", "sm_clock", "sm_clock_max",
        "pcie_gen", "pcie_width", "fan2", "driver",
    ]
    gpus = []
    for line in out.strip().splitlines():
        if not line.strip():
            continue
        row = _parse_csv(line, fields)
        idx = row.get("index", str(len(gpus)))
        gpus.append(
            {
                "index": int(idx) if str(idx).isdigit() else len(gpus),
                "name": row.get("name", "GPU"),
                "uuid": row.get("uuid"),
                "temp_c": _f(row.get("temp")),
                "mem_temp_c": _f(row.get("mem_temp")),
                "util_percent": _f(row.get("util")),
                "mem_util_percent": _f(row.get("mem_util")),
                "mem_used_mib": _f(row.get("mem_used")),
                "mem_total_mib": _f(row.get("mem_total")),
                "power_w": _f(row.get("power")),
                "power_limit_w": _f(row.get("power_limit")),
                "fan_percent": _f(row.get("fan")) if row.get("fan") not in (None, "") else _f(row.get("fan2")),
                "sm_clock_mhz": _f(row.get("sm_clock")),
                "sm_clock_max_mhz": _f(row.get("sm_clock_max")),
                "pcie_gen": _f(row.get("pcie_gen")),
                "pcie_width": _f(row.get("pcie_width")),
                "driver_version": row.get("driver"),
            }
        )
    return gpus


async def _via_cli(node: dict, attempted: list[str]) -> tuple[list[dict], str, list[str], bool]:
    from .transport import exec_on

    gpus: list[dict] = []
    warnings: list[str] = []
    remote = (node.get("mode") or "local").lower() == "ssh"
    if not remote and not shutil.which("nvidia-smi"):
        return [], "nvidia-smi", ["nvidia-smi not installed"], False

    attempted.append(" ".join(CSV_CMD))
    rc, out, err = await exec_on(node, CSV_CMD, 4.0)
    if rc != 0:
        warnings.append(err.strip() or "nvidia-smi failed")
        return [], "nvidia-smi", warnings, False
    gpus = _from_smi(out)

    attempted.append(" ".join(FULL_CMD[:1]) + " --query-gpu=<extended>")
    rc2, out2, _ = await exec_on(node, FULL_CMD, 4.0)
    if rc2 == 0 and out2.strip():
        gpus = _parse_smi(out2) or gpus

    rc3, out3, _ = await exec_on(node, PROC_CMD, 4.0)
    if rc3 == 0 and out3.strip():
        procs = {}
        for line in out3.strip().splitlines():
            cols = [c.strip() for c in line.split(",")]
            if len(cols) >= 4:
                procs.setdefault(cols[0], []).append(
                    {"pid": cols[1], "mem_mib": _f(cols[2]), "name": cols[3]}
                )
        for g in gpus:
            g["processes"] = procs.get(g.get("uuid") or "", [])
    return gpus, "nvidia-smi", warnings, True


async def _via_nvml(attempted: list[str]) -> tuple[list[dict], str, list[str], bool]:
    attempted.append("python NVML (nvidia-ml-py)")
    try:
        from pynvml import (
            NVMLError,
            nvmlDeviceGetCount,
            nvmlDeviceGetDriverVersion,
            nvmlDeviceGetFanSpeed,
            nvmlDeviceGetHandleByIndex,
            nvmlDeviceGetMemoryInfo,
            nvmlDeviceGetName,
            nvmlDeviceGetPowerUsage,
            nvmlDeviceGetTemperature,
            nvmlDeviceGetUtilizationRates,
            nvmlInit,
            NVML_TEMPERATURE_GPU,
        )
    except ImportError:
        return [], "nvml", ["pynvml not installed (pip install nvidia-ml-py)"], False

    gpus: list[dict] = []
    warnings: list[str] = []
    try:
        nvmlInit()
        for idx in range(nvmlDeviceGetCount()):
            handle = nvmlDeviceGetHandleByIndex(idx)
            mem = nvmlDeviceGetMemoryInfo(handle)

            def safe(fn, default=None):
                try:
                    return fn()
                except NVMLError:
                    return default

            gpus.append(
                {
                    "index": idx,
                    "name": safe(lambda: nvmlDeviceGetName(handle).decode()
                                 if isinstance(nvmlDeviceGetName(handle), bytes)
                                 else nvmlDeviceGetName(handle), "GPU"),
                    "temp_c": safe(lambda: nvmlDeviceGetTemperature(handle, NVML_TEMPERATURE_GPU)),
                    "util_percent": safe(lambda: nvmlDeviceGetUtilizationRates(handle).gpu),
                    "mem_used_mib": round(mem.used / (1024 * 1024), 1),
                    "mem_total_mib": round(mem.total / (1024 * 1024), 1),
                    "power_w": round(safe(lambda: nvmlDeviceGetPowerUsage(handle), 0) / 1000.0, 1),
                    "fan_percent": safe(lambda: nvmlDeviceGetFanSpeed(handle)),
                    "driver_version": safe(lambda: nvmlDeviceGetDriverVersion()),
                    "source": "NVML",
                }
            )
    except Exception as exc:
        warnings.append(f"NVML: {exc}")
        return gpus, "nvml", warnings, bool(gpus)
    return gpus, "nvml", warnings, bool(gpus)


async def _via_proc(node: dict, attempted: list[str]) -> tuple[list[dict], list[str]]:
    """Driver present but no counters: report identity from /proc/driver/nvidia."""
    gpus: list[dict] = []
    warnings: list[str] = []
    root = "/proc/driver/nvidia/gpus"
    if not os.path.isdir(root):
        return gpus, warnings
    # /proc is *this* machine's. For an ssh node this would publish the
    # collector's GPUs as the remote host's — with status "ok" and the remote
    # transport label. The scheduler's _ssh_gate only covers a *dead* endpoint,
    # so a live ssh host whose nvidia-smi is missing or unlicensed used to get
    # this container's four GPUs attributed to it.
    if (node.get("mode") or "local").lower() == "ssh":
        warnings.append("GPU identity came from the collector's own /proc; refusing "
                        "to attribute it to the ssh host")
        return [], warnings
    attempted.append("/proc/driver/nvidia/gpus")
    version = read_text("/proc/driver/nvidia/version") or ""
    for idx, bus in enumerate(sorted(os.listdir(root))):
        info = read_text(f"{root}/{bus}/information") or ""
        model = re.search(r"^Model:\s*(.+)$", info, re.M)
        power = read_text(f"{root}/{bus}/power") or ""
        gpus.append(
            {
                "index": idx,
                "name": model.group(1).strip() if model else f"GPU {bus}",
                "uuid": (re.search(r"^GPU UUID:\s*(.+)$", info, re.M) or [None, None])[1],
                "bus": bus,
                "temp_c": None,
                "util_percent": None,
                "mem_used_mib": None,
                "mem_total_mib": None,
                "power_w": None,
                "driver_version": _clean_driver(version),
                "power_state": _clean_power_state(power),
                "source": "/proc/driver/nvidia",
            }
        )
    warnings.append("GPU present but counters need sudo or nvidia-smi")
    return gpus, warnings


_DRIVER_RE = re.compile(r"(\d+\.\d+[\d.\-]*)")


def _clean_driver(version: str) -> str | None:
    """The proc version file is a release blurb — keep just the module version."""
    if not version:
        return None
    match = _DRIVER_RE.search(version)
    return match.group(1) if match else version.splitlines()[0].strip()[:48]


def _clean_power_state(power: str) -> str | None:
    """The proc 'power' file is a settings dump; only a real D-state is useful."""
    for line in (power or "").splitlines():
        head = line.split(":")[0].strip()
        if re.fullmatch(r"D[0-9a-z]+", head, re.I):
            return head
    return None


def read_text(path: str) -> str | None:
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as fh:
            return fh.read().strip()
    except OSError:
        return None


async def collect_gpus(node: dict) -> CollectorResult:
    from .transport import transport_label

    attempted: list[str] = []
    gpus, source, warnings, got_data = await _via_cli(node, attempted)
    if not got_data:
        nvml_gpus, nvml_src, nvml_warn, nvml_ok = await _via_nvml(attempted)
        if nvml_ok:
            gpus, source, warnings = nvml_gpus, nvml_src, nvml_warn
    if not gpus:
        proc_gpus, proc_warn = await _via_proc(node, attempted)
        gpus, source = proc_gpus, "/proc/driver/nvidia"
        warnings = warnings + proc_warn

    if not gpus:
        msg = "; ".join(warnings) or "no NVIDIA GPU telemetry source available"
        return CollectorResult(
            UNAVAILABLE if classify_failure(msg) == UNAVAILABLE else ERROR,
            source or "nvidia-smi",
            msg,
            {"gpus": []},
            attempted,
        )

    for g in gpus:
        g.setdefault("source", source)
        if g.get("mem_used_mib") is not None and g.get("mem_total_mib"):
            g["mem_percent"] = round(100.0 * g["mem_used_mib"] / g["mem_total_mib"], 1)
        else:
            g["mem_percent"] = None

    total_power = round(sum(g["power_w"] or 0 for g in gpus), 1)
    max_temp = max((g["temp_c"] or 0 for g in gpus), default=0)
    avg_util = round(sum(g["util_percent"] or 0 for g in gpus) / max(len(gpus), 1), 1)

    return CollectorResult(
        OK,
        source,
        "; ".join(warnings[:2]),
        {
            "gpus": gpus,
            "count": len(gpus),
            "total_power_w": total_power,
            "max_temp_c": max_temp,
            "avg_util_percent": avg_util,
            "transport": transport_label(node),
        },
        attempted,
    )
