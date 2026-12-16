"""Threshold rules evaluated server-side, the way Grafana resolves alert state.

One place defines a threshold; the collector evaluates it and the UI only paints
the severity it is told. That keeps the dashboard colours and an external alert
consumer (or a future notification channel) from disagreeing about what "hot"
means.
"""
from __future__ import annotations

from .config import THRESHOLDS

SEVERITIES = ("ok", "warn", "crit")


def worst_severity(alerts_: list[dict]) -> str:
    """Collapse a list of fired rules to the single state a card should show."""
    return max((a.get("severity", "ok") for a in alerts_), key=_rank, default="ok")


def _rank(severity: str) -> int:
    return SEVERITIES.index(severity) if severity in SEVERITIES else 0


def severity_for(value: float | None, warn: float, crit: float) -> str:
    """Higher-is-worse metric."""
    if value is None:
        return "ok"
    if value >= crit:
        return "crit"
    if value >= warn:
        return "warn"
    return "ok"


def _num(container, key: str) -> float | None:
    if isinstance(container, dict):
        value = container.get(key)
    else:
        value = getattr(container, key, None)
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return None
    return float(value)


def evaluate(snapshot: dict | None) -> list[dict]:
    """Return one entry per breached rule, worst first.

    A missing section or field yields no alert: absence of data is reported by
    the section status, and inventing an alert for hardware that was never
    probed would double-count the same problem.
    """
    if not snapshot:
        return []

    t = THRESHOLDS
    found: list[dict] = []

    def add(rule: str, metric: str, label: str, value: float | None,
            warn: float, crit: float, unit: str, note: str = "") -> None:
        sev = severity_for(value, warn, crit)
        if sev == "ok" or value is None:
            return
        found.append(
            {
                "rule": rule,
                "severity": sev,
                "metric": metric,
                "label": label,
                "value": round(value, 2),
                "warn": warn,
                "crit": crit,
                "unit": unit,
                **({"note": note} if note else {}),
            }
        )

    def sections():
        for name, payload in (snapshot.get("sections") or {}).items():
            if isinstance(payload, dict) and payload.get("status") == "ok":
                yield name, payload.get("data") or {}

    for name, data in sections():
        if name == "thermals":
            for sensor in data.get("sensors") or []:
                # lm-sensors reports per-sensor limits; honour the hardware's own
                # numbers where they exist and fall back to the configured ones.
                warn = _num(sensor, "high_c") or t["thermal_warn"]
                crit = _num(sensor, "critical_c") or t["thermal_crit"]
                ident = str(sensor.get("label") or sensor.get("chip") or "sensor")
                add("thermal", f"thermals.{ident}", ident,
                    _num(sensor, "temp_c"), warn, crit, "C")

        elif name == "gpus":
            for gpu in data.get("gpus") or []:
                ident = f"gpu{gpu.get('index', '?')}"
                label = str(gpu.get("name") or ident)
                add("thermal", f"gpus.{ident}.temp", f"{label} temp",
                    _num(gpu, "temp_c"), t["thermal_warn"], t["thermal_crit"], "C")
                pct = _num(gpu, "mem_percent")
                if pct is None:
                    used, total = _num(gpu, "mem_used_mib"), _num(gpu, "mem_total_mib")
                    pct = used / total * 100.0 if used is not None and total else None
                add("vram", f"gpus.{ident}.vram", f"{label} VRAM",
                    pct, t["vram_warn"], t["vram_crit"], "%")
                add("util", f"gpus.{ident}.util", f"{label} utilisation",
                    _num(gpu, "util_percent"), t["util_warn"], t["util_crit"], "%")
                add("power", f"gpus.{ident}.power", f"{label} power",
                    _num(gpu, "power_w"), t["power_warn"], t["power_crit"], "W")

        elif name == "system":
            load = data.get("loadavg") or []
            if load:
                cores = _num(data, "cpu_count_logical") or 1
                # normalise to per-core so the threshold means the same thing on
                # a 12-thread laptop and a 48-core workstation
                add("load", "system.load_1m", "load average (1m, per core)",
                    float(load[0]) / cores, t["load_warn"], t["load_crit"], "x")
            mem = data.get("memory") or {}
            add("memory", "system.mem_percent", "memory",
                _num(mem, "percent"), t["mem_warn"], t["mem_crit"], "%")
            add("swap", "system.swap_percent", "swap",
                _num(data.get("swap") or {}, "percent"), t["swap_warn"], t["swap_crit"], "%")
            for nvme in data.get("nvme") or []:
                # nvme-cli reports SMART overall-status; several vendors spell a
                # healthy drive differently, so only flag states we actually know
                # are bad rather than every string we do not recognise.
                state = str(nvme.get("state") or "").upper()
                healthy = {"OK", "GOOD", "NORMAL", "AVAILABLE", "LIVE",
                           "PASSED", "SUCCEEDED", "ENABLED", "READY", "-", ""}
                if state not in healthy:
                    found.append(
                        {
                            "rule": "nvme",
                            "severity": "crit",
                            "metric": f"nvme.{nvme.get('name')}.state",
                            "label": str(nvme.get("name") or "nvme"),
                            "value": state,
                            "warn": "OK",
                            "crit": "OK",
                            "unit": "",
                        }
                    )
            uptime = _num(data, "uptime_seconds")
            if uptime is not None and uptime < t["uptime_warn_low"]:
                found.append(
                    {
                        "rule": "uptime",
                        "severity": "warn",
                        "metric": "system.uptime_seconds",
                        "label": "uptime",
                        "value": round(uptime, 1),
                        "warn": t["uptime_warn_low"],
                        "crit": t["uptime_warn_low"],
                        "unit": "s",
                        "note": "host rebooted recently",
                    }
                )
            for pool in (data.get("zfs") or {}).get("pools") or []:
                health = str(pool.get("health") or "").upper()
                if health and health != "ONLINE":
                    found.append(
                        {
                            "rule": "zpool",
                            "severity": "crit",
                            "metric": f"zfs.{pool.get('name')}.health",
                            "label": f"{pool.get('name')} pool health",
                            "value": health,
                            "warn": "ONLINE",
                            "crit": "ONLINE",
                            "unit": "",
                        }
                    )
                cap = _num(pool, "capacity_percent")
                if cap is None and isinstance(pool.get("cap"), str):
                    cap = float(pool["cap"].rstrip("%")) if pool["cap"].rstrip("%") else None
                add("zfs_capacity", f"zfs.{pool.get('name')}.capacity",
                    f"{pool.get('name')} capacity", cap, t["disk_warn"], t["disk_crit"], "%")
            for mount in data.get("mounts") or []:
                where = str(mount.get("mountpoint") or mount.get("mount") or "fs")
                add("disk", f"disk.{where}", where,
                    _num(mount, "percent"), t["disk_warn"], t["disk_crit"], "%")

        elif name == "bmc":
            for fan in data.get("fans") or []:
                rpm = _num(fan, "rpm")
                if rpm is not None and rpm <= t["fan_crit_low_rpm"]:
                    found.append(
                        {
                            "rule": "fan",
                            "severity": "crit",
                            "metric": f"bmc.fan.{fan.get('name')}",
                            "label": str(fan.get("name") or "fan"),
                            "value": rpm,
                            "warn": t["fan_crit_low_rpm"],
                            "crit": t["fan_crit_low_rpm"],
                            "unit": "RPM",
                            "note": "fan at or below minimum",
                        }
                    )
            for sensor in data.get("temperatures") or []:
                add("thermal", f"bmc.{sensor.get('name')}", str(sensor.get("name") or "bmc"),
                    _num(sensor, "temp_c"), t["thermal_warn"], t["thermal_crit"], "C")
            add("psu", "bmc.power_total", "PSU draw",
                _num(data.get("power") or {}, "total_w"),
                t["power_warn"], t["power_crit"], "W")

    found.sort(key=lambda a: -_rank(a["severity"]))
    return found


def no_data_alert(snapshot: dict | None) -> dict | None:
    """A node that reports nothing is not healthy, even if it is talking.

    Without this, an unreachable host still produces a fresh snapshot (every
    section `unavailable`) and the dashboard renders it green. Grafana treats
    "no data" as its own state for exactly this reason.
    """
    sections = (snapshot or {}).get("sections") or {}
    if not sections:
        return None
    statuses = {str(payload.get("status") or "").lower() for payload in sections.values()
                if isinstance(payload, dict)}
    usable = {"ok", "stale"}
    if statuses & usable:
        return None
    reasons = {str(payload.get("reason") or "").lower() for payload in sections.values()
               if isinstance(payload, dict)}
    # "we could not reach it" vs "it needs a credential" vs "this host lacks the
    # tool": the note is operator-facing, so it must not blame a missing tool
    # when the endpoint is what is down.
    down = reasons & {"endpoint_unreachable", "no_data_yet"}
    if statuses == {"unauthorized"}:
        note, severity = "agent token missing or rejected", "warn"
    elif statuses == {"unavailable"} and down:
        note, severity = "node endpoint not reporting (host down, or agent not running)", "crit"
    elif statuses == {"unavailable"} and reasons & {"tool_missing", "not_configured"}:
        note, severity = "no collector tool available on this host", "crit"
    elif statuses == {"unavailable"}:
        note, severity = "no collector returned data for this node", "crit"
    else:
        note, severity = f"no usable data (statuses: {', '.join(sorted(statuses))})", "crit"
    return {
        "rule": "no_data",
        "severity": severity,
        "metric": "node.sections",
        "label": "telemetry coverage",
        "value": 0,
        "warn": 1,
        "crit": 1,
        "unit": "sections ok",
        "note": note,
    }


def node_offline_alert(snapshot: dict | None, age_seconds: float | None,
                       warn_seconds: float, crit_seconds: float) -> dict | None:
    """A node that stopped reporting is an alert in its own right.

    Grafana treats "no data" as a first-class state rather than a blank panel;
    the same applies here, because a dead collector is exactly the failure an
    operator needs the colour for.
    """
    if age_seconds is None or age_seconds <= warn_seconds:
        return None
    return {
        "rule": "offline",
        "severity": "crit" if age_seconds > crit_seconds else "warn",
        "metric": "node.last_seen",
        "label": "telemetry",
        "value": round(age_seconds, 1),
        "warn": warn_seconds,
        "crit": crit_seconds,
        "unit": "s",
        "note": "no frame received",
    }
