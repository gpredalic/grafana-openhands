"""Component thermals: `sensors -j` first, raw hwmon/thermal sysfs as fallback.

lm-sensors is the requested primary source. When the binary is absent (common on
minimal hosts and in containers) the collector still reads the *real* kernel
hwmon sensors, so the panel never shows synthetic numbers — and if neither path
works it reports `unavailable` with the exact command it tried.
"""
from __future__ import annotations

import json
import os
import re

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

CRITICAL_GUESS = 65000.0  # lm-sensors / hwmon emit 65261.85C for "no limit"

CATEGORY_RULES = (
    ("cpu_package", ("package id", "tctl", "k10temp", "cpu_pkg", "tdie", "tccd", "cpu")),
    ("motherboard", ("motherboard", "pch", "sbsource", "acpitz", "ambnt", "northbound")),
    ("vrm", ("vrm", "vrmsoc", "soc vdd", "vddcr", "vcore", "sb_vdd", "mps", "tstepwise")),
    ("nvme", ("nvme", "ssd", "composite", "extended")),
    ("other", ()),
)

LABEL_FIX = {
    "Tctl": "CPU Tctl (package)",
    "Tdie": "CPU Tdie",
    "Composite": "NVMe Composite",
}


def _classify(chip: str, label: str) -> str:
    blob = f"{chip} {label}".lower()
    for cat, needles in CATEGORY_RULES:
        if any(n in blob for n in needles) and cat != "other":
            if cat == "nvme" and chip == "k10temp":
                continue
            return cat
    if chip == "nvme":
        return "nvme"
    if chip.startswith("k10temp") or chip.startswith("coretemp"):
        return "cpu_package"
    return "other"


def _clean(value: float | None, limit: float = 1500.0) -> float | None:
    if value is None:
        return None
    if value <= -200.0 or value >= limit:
        return None
    return round(value, 1)


def _instance_label(text: str, chip: str, instance: int, device_count: int) -> str:
    """Several sockets can expose the same chip name — disambiguate repeats."""
    return f"{text} · #{instance}" if instance > 1 else text


def _sane_high(value: float | None) -> float | None:
    val = _clean(value)
    if val is None:
        return None
    return None if val >= CRITICAL_GUESS else val


async def collect_thermals(node: dict) -> CollectorResult:
    attempted: list[str] = []
    sensors: list[dict] = []
    chips: list[str] = []
    source = ""
    warnings: list[str] = []
    # every sysfs/proc fallback below reads this machine, not the ssh host
    local_only = (node.get("mode") or "local").lower() == "ssh"

    # ---- 1. lm-sensors ---------------------------------------------------
    # `which()` is a *local* check, so on an ssh node it would refuse to run
    # `sensors -j` remotely just because this container has no lm-sensors (the
    # gpus/incus collectors already handle that with an explicit remote check).
    if (node.get("mode") or "local").lower() == "ssh" or which("sensors"):
        attempted.append("sensors -j")
        rc, out, err = await exec_on(node, ["sensors", "-j"], 4.0)
        if rc == 0 and out.strip():
            try:
                parsed = json.loads(out)
                for chip, bodies in parsed.items():
                    chips.append(chip)
                    for body, readings in bodies.items():
                        if not isinstance(readings, dict):
                            continue
                        temp = readings.get("temp")
                        if temp is None:
                            continue
                        sensors.append(
                            {
                                "chip": chip,
                                "label": f"{chip} {body}",
                                "temp_c": _clean(float(temp)),
                                "high_c": _sane_high(readings.get("temp_high")),
                                "critical_c": _sane_high(readings.get("temp_max")),
                                "category": _classify(chip, body),
                            }
                        )
                source = "sensors -j (lm-sensors)"
            except (ValueError, TypeError) as exc:
                warnings.append(f"sensors -j parse failed: {exc}")
        else:
            warnings.append(err.strip() or "sensors -j returned nothing")
    else:
        attempted.append("sensors -j (missing)")
        warnings.append("lm-sensors not installed — "
                        + ("kernel hwmon is the collector's own, not the ssh host's"
                           if local_only else "using kernel hwmon"))

    # ---- 2. kernel hwmon -------------------------------------------------
    # /sys/class/hwmon belongs to *this* machine. On an ssh node the sensor dump
    # is the only remote source (`sensors -j`); the fallbacks are not, so they
    # must be skipped rather than published as the remote host's temperatures.
    hwmon_root = "/sys/class/hwmon"
    if not sensors and not local_only and os.path.isdir(hwmon_root):
        attempted.append("hwmon sysfs")
        seen_devices: set[str] = set()
        chip_instance: dict[str, int] = {}
        for hw in sorted(os.listdir(hwmon_root)):
            base = os.path.join(hwmon_root, hw)
            chip = (read_file(os.path.join(base, "name")) or hw).strip()
            # one hwmon dir per physical device; siblings repeat the same chip
            device = os.path.realpath(os.path.join(base, "device"))
            if device in seen_devices:
                continue
            seen_devices.add(device)
            chip_instance[chip] = chip_instance.get(chip, 0) + 1
            if chip not in chips:
                chips.append(chip)
            for entry in sorted(os.listdir(base)):
                if not entry.startswith("temp") or not entry.endswith("_input"):
                    continue
                raw = read_file(os.path.join(base, entry))
                if not raw or not raw.strip().lstrip("-").isdigit():
                    continue
                stem = entry[: -len("_input")]
                label = (read_file(os.path.join(base, f"{stem}_label")) or "").strip()
                try:
                    temp_c = int(raw.strip()) / 1000.0
                except ValueError:
                    continue
                high = read_file(os.path.join(base, f"{stem}_max"))
                crit = read_file(os.path.join(base, f"{stem}_crit"))
                sensors.append(
                    {
                        "chip": chip,
                        "label": _instance_label(
                            LABEL_FIX.get(label, f"{chip} {label}" if label else f"{chip} {stem}"),
                            chip, chip_instance.get(chip, 1), len(seen_devices)),
                        "temp_c": _clean(temp_c),
                        "high_c": _sane_high(int(high.strip()) / 1000.0) if high and high.strip().isdigit() else None,
                        "critical_c": _sane_high(int(crit.strip()) / 1000.0) if crit and crit.strip().isdigit() else None,
                        "category": _classify(chip, label or stem),
                    }
                )
        if sensors and not source:
            source = "sysfs hwmon (kernel)"

    # ---- 3. thermal zones (ACPI / SoC) -----------------------------------
    zones_root = "/sys/class/thermal"
    if os.path.isdir(zones_root) and not local_only:
        attempted.append("thermal_zone sysfs")
        for z in sorted(os.listdir(zones_root)):
            if not z.startswith("thermal_zone"):
                continue
            base = os.path.join(zones_root, z)
            raw = read_file(os.path.join(base, "temp"))
            if not raw or not raw.strip().isdigit():
                continue
            zone_type = (read_file(os.path.join(base, "type")) or z).strip()
            if zone_type in chips:
                continue
            chips.append(zone_type)
            sensors.append(
                {
                    "chip": zone_type,
                    "label": f"{zone_type} (zone)",
                    "temp_c": _clean(int(raw.strip()) / 1000.0),
                    "high_c": None,
                    "critical_c": None,
                    "category": _classify(zone_type, "zone"),
                }
            )

    # ---- 4. discrete GPU junction temps, if the nvidia driver is present --
    if os.path.isdir("/proc/driver/nvidia/gpus") and not local_only:
        attempted.append("/proc/driver/nvidia")
        for bus in sorted(os.listdir("/proc/driver/nvidia/gpus")):
            info = read_file(f"/proc/driver/nvidia/gpus/{bus}/information") or ""
            model = re.search(r"^Model:\s*(.+)$", info, re.M)
            if not model:
                continue
            sensors.append(
                {
                    "chip": f"nvidia:{bus}",
                    "label": f"{model.group(1).strip()} (PCIe {bus})",
                    "temp_c": None,
                    "high_c": None,
                    "critical_c": None,
                    "category": "gpu",
                }
            )

    if not sensors:
        msg = "; ".join(warnings) or "no thermal sensors exposed"
        return CollectorResult(
            UNAVAILABLE if classify_failure(msg) == UNAVAILABLE else ERROR,
            source or "none",
            msg,
            {"sensors": [], "chips": chips},
            attempted,
        )

    grouped: dict[str, list[dict]] = {}
    for s in sensors:
        grouped.setdefault(s["category"], []).append(s)

    per_category = {
        cat: round(max(x["temp_c"] for x in items if x["temp_c"] is not None), 1)
        for cat, items in grouped.items()
        if any(x["temp_c"] is not None for x in items)
    }

    return CollectorResult(
        OK,
        source,
        "; ".join(warnings[:3]),
        {
            "sensors": sensors,
            "chips": sorted(chips),
            "grouped": {k: len(v) for k, v in grouped.items()},
            "peaks": per_category,
            "transport": transport_label(node),
        },
        attempted,
    )
