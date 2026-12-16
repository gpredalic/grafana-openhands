"""Prometheus exposition: validity, label naming, and agent/backend parity.

The host agent cannot import backend modules (it is one copy-pasteable stdlib
file), so it carries its own copy of the renderer. This test is what stops the
two from drifting.
"""
from __future__ import annotations

import importlib.util
import re
import unittest
from pathlib import Path

from app.prometheus import PROMETHEUS_CONTENT_TYPE, render_prometheus

AGENT_PATH = Path(__file__).resolve().parents[2] / "backend" / "agent" / "host-agent.py"

SAMPLE_RE = re.compile(
    r'^(?P<name>[a-zA-Z_:][a-zA-Z0-9_:]*)'
    r'(?:\{(?P<labels>[a-zA-Z_][a-zA-Z0-9_]*="[^"]*"(?:,[a-zA-Z_][a-zA-Z0-9_]*="[^"]*")*)\})?'
    r' (?P<value>[-+0-9.eE]+|NaN|\+Inf|-Inf)$'
)
NAME_RE = re.compile(r'^[a-zA-Z_:][a-zA-Z0-9_:]*$')


def load_agent_module():
    spec = importlib.util.spec_from_file_location("wp_host_agent", AGENT_PATH)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


SNAPSHOT = {
    "node_id": "test-node",
    "ts": 1700000000.0,
    "alerts": [{"rule": "thermal", "metric": "thermal.cpu", "severity": "warn",
                "value": 91.0, "warn": 70, "crit": 88, "unit": "C", "label": "CPU package"}],
    "sections": {
        "system": {"status": "ok", "data": {
            "hostname": "bw", "cpu_load_percent": 42.5,
            "memory": {"percent": 88.0, "total": 68719476736},
            "mounts": [{"mountpoint": "/", "percent": 61.2, "device": "/dev/sda1"}],
            "cores": [{"core": 0, "load": 12.5}, {"core": 1, "load": 80.0}],
            "uptime_seconds": 123456.0, "zfs": {"pools": [{"name": "nvme-zfs", "health": "ONLINE"}]},
        }},
        "gpus": {"status": "ok", "data": {"gpus": [
            {"index": 0, "name": "RTX 5090", "temp_c": 71.0, "power_w": 300.5, "mem_percent": 95.0},
            {"index": 1, "name": "RTX 5090", "temp_c": 66.0, "power_w": 120.0, "mem_percent": 10.0},
        ]}},
        "thermals": {"status": "error", "message": "sensors not found", "data": {}},
    },
}


def parse(text: str):
    rows = []
    for line in text.splitlines():
        if not line or line.startswith("#"):
            continue
        match = SAMPLE_RE.match(line)
        assert match, f"unparseable sample line: {line!r}"
        labels = dict(re.findall(r'([a-zA-Z_][a-zA-Z0-9_]*)="([^"]*)"', match.group("labels") or ""))
        rows.append((match.group("name"), labels, match.group("value")))
    return rows


class ValidExposition(unittest.TestCase):
    def test_output_parses_as_prometheus_text(self):
        text = render_prometheus({"test-node": SNAPSHOT})
        rows = parse(text)
        self.assertGreater(len(rows), 15, "expected a meaningful number of samples")

    def test_metric_names_and_help_type_pairs(self):
        text = render_prometheus({"test-node": SNAPSHOT})
        names = {n for n, _, _ in parse(text)}
        for name in names:
            self.assertTrue(NAME_RE.match(name), f"illegal metric name {name!r}")
            self.assertIn(f"# TYPE {name} gauge", text, f"{name} has no TYPE line")
            self.assertIn(f"# HELP {name} ", text, f"{name} has no HELP line")

    def test_every_name_is_declared_once(self):
        text = render_prometheus({"n": SNAPSHOT, "m": SNAPSHOT})
        counts = {}
        for line in text.splitlines():
            if line.startswith("# TYPE "):
                counts[line.split()[2]] = counts.get(line.split()[2], 0) + 1
        dupes = {k: v for k, v in counts.items() if v > 1}
        self.assertEqual(dupes, {}, "a metric may only be typed once per exposition")

    def test_list_entries_are_labelled_not_indexed(self):
        text = render_prometheus({"test-node": SNAPSHOT})
        rows = parse(text)
        by_gpu = [r for r in rows if r[0] == "wp_gpus_gpus_temp_c"]
        self.assertEqual(len(by_gpu), 2, "each GPU should emit its own temp series")
        self.assertEqual(sorted(l["index"] for _, l, _ in by_gpu), ["0", "1"])
        self.assertNotIn("wp_gpus_gpus_0_temp_c", [n for n, _, _ in rows],
                         "array index must not be baked into the metric name")

    def test_series_is_stable_when_a_gpu_is_added(self):
        """Re-ordering a collection must not silently re-point an existing series."""
        import copy
        before = copy.deepcopy(SNAPSHOT)
        after = copy.deepcopy(SNAPSHOT)
        after["sections"]["gpus"]["data"]["gpus"].insert(0, {
            "index": 9, "name": "extra", "temp_c": 40.0, "power_w": 1.0, "mem_percent": 0.0})
        def gpu0(text):
            return next(v for n, l, v in parse(text)
                        if n == "wp_gpus_gpus_temp_c" and l.get("index") == "0")
        self.assertEqual(gpu0(render_prometheus({"n": before})),
                         gpu0(render_prometheus({"n": after})))

    def test_unavailable_sections_are_visible_as_zero(self):
        text = render_prometheus({"test-node": SNAPSHOT})
        rows = [r for r in parse(text) if r[0] == "wp_thermals_section_status"]
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0][2], "0")
        self.assertEqual(rows[0][1].get("status"), "error")

    def test_alerts_are_exposed(self):
        rows = parse(render_prometheus({"test-node": SNAPSHOT}))
        alerts = [r for r in rows if r[0] == "wp_alert_active"]
        self.assertEqual(len(alerts), 1)
        self.assertEqual(alerts[0][1].get("rule"), "thermal")
        self.assertEqual(alerts[0][1].get("severity"), "warn")

    def test_node_label_present_on_every_series(self):
        rows = parse(render_prometheus({"test-node": SNAPSHOT}))
        self.assertTrue(rows)
        for _, labels, _ in rows:
            self.assertEqual(labels.get("node"), "test-node")

    def test_non_numeric_and_nan_values_are_dropped(self):
        text = render_prometheus({"n": {"node_id": "n", "ts": 1.0, "sections": {"system": {
            "status": "ok", "data": {"hostname": "bw", "health": "ONLINE",
                                     "nan": float("nan"), "cap": "93%",
                                     "nested": {"deep": {"x": 1}}}}}}})
        names = {n for n, _, _ in parse(text)}
        self.assertNotIn("wp_system_hostname", names, "strings are not samples")
        self.assertNotIn("wp_system_nan", names, "NaN is not a sample")
        self.assertIn("wp_system_cap", names, "percent strings should coerce")
        self.assertIn("wp_system_nested_deep_x", names)

    def test_content_type_is_the_prometheus_one(self):
        self.assertEqual(PROMETHEUS_CONTENT_TYPE, "text/plain; version=0.0.4; charset=utf-8")

    def test_empty_fleet_still_renders(self):
        self.assertEqual(render_prometheus({}), "\n")


class AgentBackendParity(unittest.TestCase):
    """The agent's inlined renderer must agree with the backend's."""

    def test_agent_file_exists_and_declares_the_endpoint(self):
        source = AGENT_PATH.read_text()
        self.assertIn("def render_prometheus(", source)
        self.assertIn('path == "/metrics"', source)

    def test_agent_emits_the_same_samples(self):
        agent = load_agent_module()
        agent_rows = parse(agent.render_prometheus(SNAPSHOT))
        backend_rows = parse(render_prometheus({SNAPSHOT["node_id"]: SNAPSHOT}))
        self.assertGreater(len(agent_rows), 15)

        def key(row):
            name, labels, value = row
            return name, tuple(sorted(labels.items())), value

        agent_keys = {key(r) for r in agent_rows if r[0].startswith("wp_")}
        backend_keys = {key(r) for r in backend_rows if r[0].startswith("wp_")}
        # backend adds a node label on every series, so compare by stripping it
        def without_node(keys):
            out = set()
            for name, labels, value in keys:
                stripped = tuple((k, v) for k, v in labels if k != "node")
                out.add((name, stripped, value))
            return out
        self.assertEqual(without_node(agent_keys), without_node(backend_keys),
                         "host-agent and backend Prometheus output diverged")

    def test_agent_metric_names_are_a_subset_of_backend_vocabulary(self):
        agent = load_agent_module()
        agent_names = {n for n, _, _ in parse(agent.render_prometheus(SNAPSHOT))}
        backend_names = {n for n, _, _ in parse(render_prometheus({SNAPSHOT["node_id"]: SNAPSHOT}))}
        self.assertLessEqual(agent_names - {"workstation_pulse_scrape_timestamp_seconds"},
                             backend_names)


class RouteIsWired(unittest.TestCase):
    def test_metrics_route_exists_on_the_app(self):
        source = (Path(__file__).resolve().parents[1] / "app" / "main.py").read_text()
        self.assertIn('@app.get("/metrics"', source)
        # scraping must not trigger hardware collection
        self.assertIn("store.all_snapshots()", source[source.index('@app.get("/metrics"'):][:900])
        self.assertNotIn("_node_snapshot(node, now)", source[source.index('@app.get("/metrics"'):][:900])


if __name__ == "__main__":
    unittest.main()
