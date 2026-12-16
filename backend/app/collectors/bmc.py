"""BMC / IPMI hardware health.

Two independent paths, both live:
  * `ipmitool -I lanplus sensor` / `sdr` (password passed via IPMITOOL_PASSWORD
    so credentials never appear in the process list)
  * Redfish over HTTPS (Chassis / Thermal / Power / Systems) using httpx

Whatever the BMC exposes gets classified into fans, temperatures,psu rails and
health state. No fallback data is invented: an unreachable BMC renders as
`unavailable` with the exact error.
"""
from __future__ import annotations

import asyncio
import os
import re
import time
from urllib.parse import urlparse

import httpx

from ..config import (BMC_CMD_TIMEOUT, BMC_CONNECT_TIMEOUT, BMC_PROBE_SECONDS,
                      BMC_RETRY_MAX_SECONDS, BMC_RETRY_SECONDS)

from .shell import (ERROR, NOT_CONFIGURED, OK, UNAVAILABLE,
                     CollectorResult, classify_failure, which)

SENSORS_CMD = ["ipmitool", "-I", "lanplus", "-H", "{host}", "-U", "{user}", "-E", "sensor"]
SDR_CMD = ["ipmitool", "-I", "lanplus", "-H", "{host}", "-U", "{user}", "-E", "sdr", "elist"]
CHASSIS_CMD = ["ipmitool", "-I", "lanplus", "-H", "{host}", "-U", "{user}", "-E", "chassis", "status"]
MC_CMD = ["ipmitool", "-I", "lanplus", "-H", "{host}", "-U", "{user}", "-E", "mc", "info"]

READING_RE = re.compile(
    r"^(?P<name>[^|]+)\s*\|\s*(?P<value>-?[\d.]+|na|ns|no reading|disabled)"
    r"\s*\|\s*(?P<unit>[A-Za-z%]*)\s*\|\s*(?P<state>[A-Za-z_\- ]*)$"
)


def _bmc_config(node: dict) -> dict:
    return {
        "host": node.get("bmc_host") or "",
        "user": node.get("bmc_user") or "",
        "password": node.get("bmc_password") or "",
        "interface": node.get("bmc_interface") or "lanplus",
        "redfish_url": node.get("redfish_url") or "",
        "redfish_user": node.get("redfish_user") or node.get("bmc_user") or "",
        "redfish_password": node.get("redfish_password") or node.get("bmc_password") or "",
    }


def _classify(name: str, unit: str) -> str:
    low = name.lower()
    if unit.strip().upper() == "RPM" or "fan" in low or "tach" in low:
        return "fan"
    if unit.strip() == "C" or "temp" in low or "inlet" in low or "exhaust" in low or "cpu" in low:
        return "temperature"
    if unit.strip() in ("W", "V", "A", "Wh") or "psu" in low or "power" in low or "watt" in low:
        return "power"
    if "status" in low or "presence" in low or "drive" in low:
        return "discrete"
    return "other"


def _parse_reading_lines(text: str) -> list[dict]:
    sensors: list[dict] = []
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith(" sensor list"):
            continue
        if "|" in line:
            m = READING_RE.match(line)
            if not m:
                parts = [p.strip() for p in line.split("|")]
                if len(parts) < 3:
                    continue
                name, value, unit = parts[0], parts[1], parts[2]
                state = parts[3] if len(parts) > 3 else "ok"
                entity = parts[4] if len(parts) > 4 else ""
            else:
                name, value, unit, state = m.group("name"), m.group("value"), m.group("unit"), m.group("state")
                entity = ""
            numeric = None
            try:
                numeric = float(value)
            except (TypeError, ValueError):
                numeric = None
            sensors.append(
                {
                    "name": name.strip(),
                    "value": numeric,
                    "raw": value,
                    "unit": unit.strip(),
                    "state": (state or "ok").strip().lower(),
                    "entity": entity,
                    "kind": _classify(name, unit),
                }
            )
        else:
            # `ipmitool sensor` plain table: "<name> | <value> <unit> | <state>"
            m2 = re.match(r"^(.+?)\s+(-?[\d.]+|ns|na|no reading)\s*([A-Za-z%]*)\s*\|\s*([A-Za-z_\- ]*)$", line)
            if m2:
                name, value, unit, state = m2.groups()
                try:
                    numeric: float | None = float(value)
                except ValueError:
                    numeric = None
                sensors.append(
                    {
                        "name": name.strip(),
                        "value": numeric,
                        "raw": value,
                        "unit": unit.strip(),
                        "state": state.strip().lower(),
                        "entity": "",
                        "kind": _classify(name, unit),
                    }
                )
    return sensors


async def _ipmitool(node: dict, attempted: list[str]) -> tuple[list[dict], dict, list[str], bool]:
    cfg = _bmc_config(node)
    warnings: list[str] = []
    if not cfg["host"]:
        return [], {}, ["BMC host not configured"], False
    if not which("ipmitool"):
        return [], {}, ["ipmitool not installed"], False

    async def invoke(args_cmd: list[str]) -> tuple[int, str, str]:
        from .transport import run as _run  # local import keeps type checkers happy

        cmd = [c.replace("{host}", cfg["host"]).replace("{user}", cfg["user"]) for c in args_cmd]
        cmd[2] = cfg["interface"]
        env = dict(os.environ)
        if cfg["password"]:
            env["IPMITOOL_PASSWORD"] = cfg["password"]
        proc = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
            env=env,
        )
        try:
            out, err = await asyncio.wait_for(proc.communicate(), timeout=BMC_CMD_TIMEOUT)
        except asyncio.TimeoutError:
            proc.kill()
            return -1, "", f"ipmitool timed out after {BMC_CMD_TIMEOUT:g}s"
        return proc.returncode or 0, out.decode("utf-8", "replace"), err.decode("utf-8", "replace")

    attempted.extend(("ipmitool sensor", "ipmitool sdr elist"))
    # sensor and sdr are independent readings of the same interface; run them
    # concurrently so an unreachable BMC costs one timeout, not two.
    (rc, out, err), (rc2, out2, err2) = await asyncio.gather(
        invoke(SENSORS_CMD), invoke(SDR_CMD))
    sensors = _parse_reading_lines(out) if rc == 0 else []
    if rc != 0:
        warnings.append(err.strip() or "ipmitool sensor failed")
    if not sensors:
        if rc2 == 0:
            sensors = _parse_reading_lines(out2)
        else:
            warnings.append(err2.strip() or "ipmitool sdr failed")

    health: dict = {}
    attempted.append("ipmitool chassis status")
    rc3, out3, _ = await invoke(CHASSIS_CMD)
    if rc3 == 0:
        for line in out3.splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                health[k.strip().lower().replace(" ", "_")] = v.strip()
    attempted.append("ipmitool mc info")
    rc4, out4, _ = await invoke(MC_CMD)
    if rc4 == 0:
        info = {}
        for line in out4.splitlines():
            if ":" in line:
                k, v = line.split(":", 1)
                info[k.strip().lower().replace(" ", "_")] = v.strip()
        health["firmware"] = info.get("firmware_revision")
        health["product"] = info.get("product_name")
        health["manufacturer"] = info.get("manufacturer_id")

    return sensors, health, warnings, bool(sensors or health)


def _rf(path: str, base: str) -> str:
    return base.rstrip("/") + path


async def _redfish(node: dict, attempted: list[str]) -> tuple[list[dict], dict, list[str], bool]:
    cfg = _bmc_config(node)
    base = _redfish_base(cfg)
    warnings: list[str] = []
    if not base:
        return [], {}, ["no Redfish endpoint configured"], False
    attempted.append(f"GET {base}/redfish/v1/Systems")

    auth = (cfg["redfish_user"], cfg["redfish_password"]) if cfg["redfish_user"] else None
    sensors: list[dict] = []
    health: dict = {}
    try:
        # A dead BMC is the common case here, so bound the *connect* phase
        # separately: the 6s overall timeout is for a slow-but-alive BMC, while
        # an unroutable host should fail in about a second.
        timeout = httpx.Timeout(6.0, connect=BMC_CONNECT_TIMEOUT)
        async with httpx.AsyncClient(verify=False, timeout=timeout, auth=auth) as client:
            root = await client.get(_rf("/redfish/v1", base))
            if root.status_code >= 400:
                return [], {}, [f"Redfish root HTTP {root.status_code}"], False
            links = root.json()
            thermal_url = (links.get("ThermalServices") or {}).get("Collections", [{}])[0].get("@odata.id")
            power_url = (links.get("JsonSchemas") and None) or None
            services = links
            # Thermal + Power are top-level collections in the Redfish spec.
            thermal = await client.get(thermal_url or _rf("/redfish/v1/Thermal", base))
            if thermal.status_code == 200:
                tdata = thermal.json()
                health["thermal_id"] = tdata.get("Id")
                for member in tdata.get("Members", []):
                    sub = await client.get(member["@odata.id"])
                    if sub.status_code != 200:
                        continue
                    body = sub.json()
                    for fan in body.get("Fans", []):
                        sensors.append(
                            {
                                "name": fan.get("MemberName") or fan.get("Name") or "Fan",
                                "value": fan.get("Reading"),
                                "raw": str(fan.get("Reading", "")),
                                "unit": (fan.get("ReadingUnits") or "RPM"),
                                "state": (fan.get("Status") or {}).get("Health", "ok").lower(),
                                "entity": "Redfish",
                                "kind": "fan",
                            }
                        )
                    for temp in body.get("Temperatures", []):
                        sensors.append(
                            {
                                "name": temp.get("MemberName") or temp.get("Name") or "Temp",
                                "value": temp.get("ReadingCelsius"),
                                "raw": str(temp.get("ReadingCelsius", "")),
                                "unit": "C",
                                "state": (temp.get("Status") or {}).get("Health", "ok").lower(),
                                "entity": "Redfish",
                                "kind": "temperature",
                            }
                        )
            power = await client.get(_rf("/redfish/v1/Power", base))
            if power.status_code == 200:
                pdata = power.json()
                for psu in pdata.get("PowerControl", []):
                    sensors.append(
                        {
                            "name": psu.get("MemberName") or "System Power",
                            "value": psu.get("PowerConsumedWatts"),
                            "raw": str(psu.get("PowerConsumedWatts", "")),
                            "unit": "W",
                            "state": (psu.get("Status") or {}).get("Health", "ok").lower(),
                            "entity": "Redfish",
                            "kind": "power",
                        }
                    )
                for psu in pdata.get("PowerSupplies", []):
                    sensors.append(
                        {
                            "name": psu.get("Name") or "PSU",
                            "value": (psu.get("PowerSupplyInputType") or {}).get("value")
                            if isinstance(psu.get("PowerSupplyInputType"), dict)
                            else psu.get("LinesInputVoltageMax"),
                            "raw": str(psu.get("Status", {}).get("Health", "")),
                            "unit": "",
                            "state": (psu.get("Status") or {}).get("Health", "ok").lower(),
                            "entity": "PSU",
                            "kind": "power",
                        }
                    )
            systems = await client.get(_rf("/redfish/v1/Systems", base))
            if systems.status_code == 200:
                for member in systems.json().get("Members", []):
                    sub = await client.get(member["@odata.id"])
                    if sub.status_code == 200:
                        body = sub.json()
                        health["system"] = body.get("Id")
                        health["power_state"] = body.get("PowerState")
                        health["model"] = body.get("Model")
                        health["manufacturer"] = body.get("Manufacturer")
                        health["status"] = (body.get("Status") or {}).get("Health")
                        break
            if power.status_code >= 400:
                warnings.append(f"Redfish power HTTP {power.status_code}")
    except httpx.HTTPError as exc:
        warnings.append(f"Redfish unreachable: {exc.__class__.__name__}")
        return sensors, health, warnings, bool(sensors or health)
    except (ValueError, KeyError, IndexError) as exc:
        warnings.append(f"Redfish parse error: {exc}")
    return sensors, health, warnings, bool(sensors or health)


# Per-node back-off: node fingerprint -> (resume_at, last_error).
# Keyed by the BMC configuration, so editing a host or credential in the UI
# clears the penalty instead of waiting out a timer against a target the user
# has already changed.
# key -> (resume_at, last_error, window_seconds). The window doubles on each
# consecutive failure (capped), so a permanently offline BMC costs one cheap TCP
# probe per window instead of one per tick.
_backoff: dict[str, tuple[float, str, float]] = {}


# Reachability markers, deliberately separate from classify_failure(): that
# function picks the label the card shows, while this decides whether another
# full attempt is worth the wall-clock cost.
REACHABILITY_MARKERS = (
    "timed out", "timeout", "connecterror", "connect error", "connect timeout",
    "unreachable", "connection refused", "failed to connect", "unable to connect",
    "name or service not known", "no route to host", "sslerror",
)


def _redfish_base(cfg: dict) -> str:
    """The Redfish endpoint that will actually be contacted.

    A bare BMC host is enough: iDRAC/iLO supermicro BMCs serve Redfish at
    https://<bmc>/redfish/v1 by default, so the collector derives it rather than
    requiring the user to fill in a second field.
    """
    if cfg.get("redfish_url"):
        return cfg["redfish_url"]
    return f"https://{cfg['host']}" if cfg.get("host") else ""


def _probe_host(cfg: dict) -> str | None:
    """Host to TCP-probe while a BMC is on back-off.

    Must mirror _redfish_base(): the probe only saves time if it predicts the
    expensive call. Probing nothing while still dialling Redfish is what made
    every back-off window re-pay the full connect timeout.
    """
    base = _redfish_base(cfg)
    return urlparse(base).hostname if base else None


def _next_window(current: float) -> float:
    return min(current * 2, BMC_RETRY_MAX_SECONDS)


def _unreachable_result(cfg: dict, last_error: str, remaining: int,
                        probe_host: str | None) -> CollectorResult:
    """What the BMC card shows while a dead BMC is on back-off.

    ``attempted`` stays truthful: inside a window nothing was dialled, so it
    must not claim a probe happened.
    """
    attempted = ([f"tcp:{probe_host}:443 (probe)"] if probe_host
                 else ["ipmitool/redfish (paused)"])
    return CollectorResult(
        ERROR,
        "ipmitool/redfish",
        f"BMC unreachable ({last_error}); next full probe in ~{remaining}s",
        {"sensors": [], "fans": [], "temperatures": [], "power": [], "health": {}},
        attempted,
    )


def _was_unreachable(warnings: list[str]) -> bool:
    low = " ".join(warnings).lower()
    return any(marker in low for marker in REACHABILITY_MARKERS)


def _target_key(cfg: dict) -> str:
    return f"{cfg.get('host') or ''}|{cfg.get('redfish_url') or ''}|{cfg.get('user') or ''}"


async def _tcp_probe(host: str, port: int, timeout: float) -> bool:
    """Cheap reachability check used while a failed BMC is on back-off."""
    try:
        _, writer = await asyncio.wait_for(
            asyncio.open_connection(host, port), timeout=timeout)
    except (OSError, asyncio.TimeoutError):
        return False
    try:
        writer.close()
        await writer.wait_closed()
    except OSError:
        pass
    return True


async def collect_bmc(node: dict) -> CollectorResult:
    cfg = _bmc_config(node)
    if not cfg["host"] and not cfg["redfish_url"]:
        return CollectorResult(
            UNAVAILABLE,
            "none",
            "BMC not configured for this node — add a BMC/IPMI host in + Add Node",
            {"sensors": [], "fans": [], "temperatures": [], "power": [], "health": {}},
            ["ipmitool sensor", "redfish"],
            NOT_CONFIGURED,
        )

    key = _target_key(cfg)
    entry = _backoff.get(key)
    # Carried through a full attempt so consecutive failures keep doubling. A
    # host that answers TCP but never serves a BMC response passes the probe,
    # pays the whole command timeout, and would otherwise restart at the base
    # window on every expiry.
    prev_window = entry[2] if entry else 0.0
    if entry:
        resume_at, last_error, window = entry
        now = time.time()
        if resume_at > now:
            # Inside the penalty window: cost nothing at all, do not even probe.
            return _unreachable_result(cfg, last_error, int(resume_at - now) + 1, None)
        # Window expired: exactly one cheap probe decides whether a full attempt
        # is worth the tick budget. Without this gate every expiry re-paid a
        # connect timeout; with a probe every tick we paid BMC_PROBE_SECONDS
        # forever, which is the same 300ms jitter one level down.
        probe_host = _probe_host(cfg)
        if probe_host and not await _tcp_probe(probe_host, 443, BMC_PROBE_SECONDS):
            grown = _next_window(window)
            _backoff[key] = (time.time() + grown, last_error, grown)
            return _unreachable_result(cfg, last_error, int(grown), probe_host)
        _backoff.pop(key, None)       # reachable (or IPMI-only): try for real

    attempted: list[str] = []
    ipmi_sensors, ipmi_health, ipmi_warn, ipmi_ok = await _ipmitool(node, attempted)
    rf_sensors, rf_health, rf_warn, rf_ok = await _redfish(node, attempted)

    sensors = ipmi_sensors + rf_sensors
    health = {**rf_health, **ipmi_health}
    warnings = ipmi_warn + rf_warn

    if not sensors and not health:
        msg = "; ".join(warnings) or "BMC returned no readings"
        status = UNAVAILABLE if classify_failure(msg) == UNAVAILABLE else ERROR
        # Back off only on reachability failures. A missing tool costs nothing
        # to re-check, so installing ipmitool takes effect on the next tick
        # rather than up to BMC_RETRY_SECONDS later.
        if _was_unreachable(warnings):
            window = min(max(BMC_RETRY_SECONDS, prev_window * 2), BMC_RETRY_MAX_SECONDS)
            _backoff[key] = (time.time() + window, msg[:120], window)
        return CollectorResult(
            status,
            "ipmitool/redfish",
            msg,
            {"sensors": [], "fans": [], "temperatures": [], "power": [], "health": {}},
            attempted,
        )
    _backoff.pop(key, None)

    fans = [s for s in sensors if s["kind"] == "fan"]
    temps = [s for s in sensors if s["kind"] == "temperature"]
    power = [s for s in sensors if s["kind"] == "power"]
    states = [s["state"] for s in sensors]
    overall = "ok"
    if any(s in ("cr", "critical", "noncritical", "noncritical") for s in states):
        overall = "warning" if "cr" not in states else "critical"
    if health.get("status") and str(health["status"]).lower() in ("warning", "critical"):
        overall = str(health["status"]).lower()

    summary = {
        "fan_min_rpm": min((f["value"] for f in fans if f["value"] is not None), default=None),
        "fan_max_rpm": max((f["value"] for f in fans if f["value"] is not None), default=None),
        "fan_count": len(fans),
        "temp_max_c": max((t["value"] for t in temps if t["value"] is not None), default=None),
        "temp_count": len(temps),
        "power_total_w": round(sum(p["value"] or 0 for p in power if p["value"] is not None), 1) or None,
        "power_count": len(power),
        "health": overall,
    }

    return CollectorResult(
        OK,
        "ipmitool" if ipmi_ok and not rf_ok else ("redfish" if rf_ok and not ipmi_ok else "ipmitool+redfish"),
        "; ".join(warnings[:3]),
        {
            "config": {k: ("" if "password" in k else v) for k, v in cfg.items()},
            "sensors": sensors,
            "fans": fans,
            "temperatures": temps,
            "power": power,
            "health": health,
            "summary": summary,
        },
        attempted,
    )
