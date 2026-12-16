"""Prometheus text exposition for collected snapshots.

The host agent carries its own copy of this renderer (it must stay a single
copy-pasteable stdlib file), so backend/tests/test_prometheus.py asserts both
implementations emit the same samples for the same snapshot.
"""
from __future__ import annotations

import re

PROMETHEUS_CONTENT_TYPE = "text/plain; version=0.0.4; charset=utf-8"

# Keys that name a list entry. Emitting `metric_0_temp` for the first GPU would
# re-point a series the moment a GPU is added or re-ordered; a label does not.
ID_KEYS = ("index", "core", "id", "name", "label", "mountpoint", "device", "slot", "chip", "instance")


def sanitize_metric(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9_]", "_", text)


def _coerce(value):
    if isinstance(value, bool):
        return 1.0
    if isinstance(value, str):
        try:
            return float(value.rstrip("%"))
        except ValueError:
            return None
    if isinstance(value, (int, float)):
        number = float(value)
        return number if number == number else None  # drop NaN
    return None


def render_prometheus(snapshots: dict[str, dict]) -> str:
    lines: list[str] = []
    documented: set[str] = set()

    def sample(name: str, value, labels: dict | None = None) -> None:
        number = _coerce(value)
        if number is None:
            return
        if name not in documented:
            documented.add(name)
            lines.append(f"# HELP {name} workstation-pulse telemetry")
            lines.append(f"# TYPE {name} gauge")
        label_text = ""
        if labels:
            pairs = []
            for key, raw in labels.items():
                text = str(raw).replace("\\", "").replace('"', "'").replace("\n", " ")
                pairs.append(f'{key}="{text}"')
            label_text = "{" + ",".join(pairs) + "}"
        lines.append(f"{name}{label_text} {number:g}")

    def walk(prefix: str, obj, labels: dict) -> None:
        if isinstance(obj, dict):
            for key, value in obj.items():
                walk(sanitize_metric(f"{prefix}_{key}"), value, labels)
        elif isinstance(obj, list):
            for index, value in enumerate(obj):
                if isinstance(value, dict):
                    ident_key = next((k for k in ID_KEYS if value.get(k) not in (None, "")), None)
                    if ident_key is not None:
                        merged = dict(labels)
                        merged[sanitize_metric(ident_key)] = str(value[ident_key])
                        for key, child in value.items():
                            if key == ident_key:
                                continue
                            walk(sanitize_metric(f"{prefix}_{key}"), child, merged)
                        continue
                walk(f"{prefix}_{index}", value, labels)
        else:
            sample(prefix, obj, labels)

    for node_id, snapshot in sorted((snapshots or {}).items()):
        node_labels = {"node": str(node_id)}
        sample("workstation_pulse_up", 1 if snapshot else 0, node_labels)
        ts = _coerce((snapshot or {}).get("ts"))
        if ts is not None:
            sample("workstation_pulse_snapshot_timestamp_seconds", ts, node_labels)
        for alert in (snapshot or {}).get("alerts") or []:
            sample("wp_alert_active", 1, {
                **node_labels,
                "rule": sanitize_metric(str(alert.get("rule") or "")),
                "metric": str(alert.get("metric") or ""),
                "severity": str(alert.get("severity") or "warn"),
            })
        for section_name, section in ((snapshot or {}).get("sections") or {}).items():
            safe = sanitize_metric(f"wp_{section_name}")
            status = str(section.get("status") or "unknown")
            sample(f"{safe}_section_status", 1 if status == "ok" else 0,
                   {**node_labels, "status": status})
            walk(safe, section.get("data"), node_labels)
    return "\n".join(lines) + "\n"
