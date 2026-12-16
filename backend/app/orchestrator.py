"""Per-node collection orchestration + series extraction for the ring buffers."""
from __future__ import annotations

import asyncio
import time

from .collectors.bmc import collect_bmc
from .collectors.gpus import collect_gpus
from .collectors.incus import collect_incus
from .collectors.services import collect_services
from .collectors.shell import CollectorResult
from .collectors.system import collect_system
from .collectors.thermals import collect_thermals

# ifOperStatus is an enum; as a series it has to be numeric, and 1/0 is what the
# MIB means by up/down. Anything else (dormant, notPresent, a string the agent
# invented) is "not up", which is the honest reading for a link series.
_IF_OPER_VALUE = {"up": 1.0, "down": 0.0}

# series key templates: (path into collector data, series key)
def _iter_series(section: str, data: dict):
    """Yield (key, value) pairs worth keeping a 30-minute history of."""
    if section == "reachability":
        # The two questions a ping node answers, as two series: was it there
        # (1/0, the availability view) and how fast did it answer. The age is
        # not a series — for a live node it is ~0 every tick, pure noise.
        yield "reachability.up", 1.0 if data.get("up") else 0.0
        yield "reachability.rtt_ms", data.get("rtt_ms")
    elif section == "snmp":
        yield "snmp.rtt_ms", data.get("rtt_ms")
        processors = data.get("processors") or {}
        yield "snmp.cpu_percent", processors.get("percent_avg")
        mem = data.get("memory") or {}
        yield "snmp.memory_percent", mem.get("percent")
        for disk in (data.get("disks") or [])[:8]:
            name = _slug(disk.get("description"))
            yield f"snmp.disk.{name}.percent", disk.get("percent")
        for sensor in (data.get("temperatures") or [])[:8]:
            yield f"snmp.thermal.{_slug(sensor.get('label'))}", sensor.get("temp_c")
        for iface in (data.get("interfaces") or [])[:8]:
            name = _slug(iface.get("name"))
            yield f"snmp.link.{name}.state", _IF_OPER_VALUE.get(iface.get("oper_status"))
            yield f"snmp.link.{name}.in_octets", iface.get("in_octets")
            yield f"snmp.link.{name}.out_octets", iface.get("out_octets")
    elif section == "system":
        yield "cpu.util", data.get("cpu_load_percent")
        mem = data.get("memory") or {}
        yield "memory.used_gb", (mem.get("used") or 0) / 1e9 if mem else None
        yield "memory.percent", mem.get("percent")
        swap = data.get("swap") or {}
        yield "swap.percent", swap.get("percent")
        for i, core in enumerate(data.get("cores") or []):
            if i < 8:
                yield f"core.{i}.load", core.get("load")
        for pool in (data.get("zfs") or {}).get("pools") or []:
            name = pool.get("name")
            if name:
                for field in ("cap", "frag"):
                    val = str(pool.get(field) or "").strip().rstrip("%")
                    if val:
                        try:
                            yield f"zfs.{name}.{field}", float(val)
                        except ValueError:
                            pass
        io = data.get("disks_io") or {}
        yield "disk.read_bytes", io.get("read_bytes")
        yield "disk.write_bytes", io.get("write_bytes")
        net = data.get("net_io") or {}
        yield "net.rx_bytes", net.get("rx_bytes")
        yield "net.tx_bytes", net.get("tx_bytes")
    elif section == "thermals":
        for s in data.get("sensors") or []:
            if s.get("temp_c") is not None:
                key = f"thermal.{_slug(s.get('chip'))}.{_slug(s.get('label'))}"
                yield key, s.get("temp_c")
        for cat, val in (data.get("peaks") or {}).items():
            yield f"thermal_peak.{cat}", val
    elif section == "gpus":
        for g in data.get("gpus") or []:
            idx = g.get("index")
            yield f"gpu.{idx}.temp_c", g.get("temp_c")
            yield f"gpu.{idx}.util", g.get("util_percent")
            yield f"gpu.{idx}.power_w", g.get("power_w")
            yield f"gpu.{idx}.mem_used_mib", g.get("mem_used_mib")
            yield f"gpu.{idx}.mem_percent", g.get("mem_percent")
            yield f"gpu.{idx}.fan", g.get("fan_percent")
        yield "gpu.total_power_w", data.get("total_power_w")
        yield "gpu.max_temp_c", data.get("max_temp_c")
        yield "gpu.avg_util", data.get("avg_util_percent")
    elif section == "bmc":
        for f in data.get("fans") or []:
            if f.get("value") is not None:
                yield f"bmc.fan.{_slug(f.get('name'))}.rpm", f.get("value")
        for t in data.get("temperatures") or []:
            if t.get("value") is not None:
                yield f"bmc.temp.{_slug(t.get('name'))}.c", t.get("value")
        for p in data.get("power") or []:
            if p.get("value") is not None:
                yield f"bmc.power.{_slug(p.get('name'))}.w", p.get("value")
        summary = data.get("summary") or {}
        yield "bmc.fan_min_rpm", summary.get("fan_min_rpm")
        yield "bmc.temp_max_c", summary.get("temp_max_c")
        yield "bmc.power_total_w", summary.get("power_total_w")
    elif section == "incus":
        for inst in data.get("instances") or []:
            name = _slug(inst.get("name"))
            yield f"incus.{name}.mem_bytes", inst.get("memory_usage_bytes")
            yield f"incus.{name}.cpu_seconds", inst.get("cpu_seconds")
    elif section == "services":
        for s in data.get("services") or []:
            if s.get("pinned"):
                yield f"service.{_slug(s.get('id'))}.mem_bytes", s.get("memory_bytes")


def _slug(value) -> str:
    text = str(value or "unknown")
    out = []
    for ch in text:
        out.append(ch if ch.isalnum() else "_")
    return "".join(out).strip("_").lower()[:64] or "unknown"


async def collect_node(node: dict, pinned_services: list[str]) -> dict:
    """Fan out every collector for one node, tolerating per-collector failures."""
    started = time.time()
    jobs = {
        "system": asyncio.create_task(collect_system(node)),
        "thermals": asyncio.create_task(collect_thermals(node)),
        "gpus": asyncio.create_task(collect_gpus(node)),
        "bmc": asyncio.create_task(collect_bmc(node)),
        "incus": asyncio.create_task(collect_incus(node)),
        "services": asyncio.create_task(collect_services(node, pinned_services)),
    }
    results: dict[str, CollectorResult | Exception] = {}
    done = await asyncio.gather(*jobs.values(), return_exceptions=True)
    for name, res in zip(jobs, done):
        results[name] = res

    sections: dict[str, dict] = {}
    for name, res in results.items():
        if isinstance(res, Exception):
            sections[name] = CollectorResult("error", name, f"{res.__class__.__name__}: {res}").as_dict()
        else:
            sections[name] = res.as_dict()

    return {
        "node_id": node.get("id"),
        "ts": time.time(),
        "duration_ms": round((time.time() - started) * 1000, 1),
        "sections": sections,
    }


def snapshot_to_series(snapshot: dict):
    """Yield (section, key, value) so the caller can push them into the ring."""
    ts = snapshot.get("ts", time.time())
    for section, payload in (snapshot.get("sections") or {}).items():
        if payload.get("status") != "ok":
            continue
        for key, value in _iter_series(section, payload.get("data") or {}):
            if value is not None:
                yield ts, key, value
