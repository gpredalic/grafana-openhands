"""The /metrics route over real HTTP, not just the renderer.

Two things the renderer tests cannot catch:
  * FastAPI re-serializes a bare ``str`` return through the route's
    ``response_class`` and silently drops the ``version=0.0.4`` parameter, which
    is what tells a scraper which exposition format it is looking at.
  * whether the route is reachable and wired to the live store at all.

Note on fixtures: the scheduler's self-heal drops any node missing from the
registry, so a snapshot injected in setUp can vanish before the request lands.
These tests wait for a genuine tick and assert against real fleet output.
"""
from __future__ import annotations

import re
import time
import unittest

from fastapi.testclient import TestClient

from app.main import app, store

NAME_RE = re.compile(r"^[a-zA-Z_:][a-zA-Z0-9_:]*$")
LABEL_PAIR_RE = re.compile(r'([a-zA-Z_][a-zA-Z0-9_]*)="((?:[^"]|"")*)"')
VALUE_RE = re.compile(r"^(?:[-+0-9.eE]+|NaN|\+Inf|-Inf)$")


def parse_sample(line: str):
    """Split an exposition sample into (name, labels, value), or None if the
    line is not well-formed. Structural rather than one big regex, because the
    label set may contain commas and escaped quotes inside values."""
    brace = line.find("{")
    if brace == -1:
        name, labels_text, rest = line, None, ""
        split = name.find(" ")
        if split == -1:
            return None
        name, rest = name[:split], name[split:]
    else:
        close = line.rfind("}")
        if close < brace:
            return None
        name = line[:brace]
        labels_text = line[brace + 1:close]
        rest = line[close + 1:]

    if not NAME_RE.match(name) or not rest.startswith(" "):
        return None
    value = rest[1:].strip()
    if not VALUE_RE.match(value):
        return None

    labels: dict[str, str] = {}
    if labels_text:
        for key, val in LABEL_PAIR_RE.findall(labels_text):
            labels[key] = val
        # reject a label set that did not parse completely
        if ",".join(f'{k}="{v}"' for k, v in labels.items()) != labels_text:
            return None
    return name, labels, value


def wait_for_collection(timeout: float = 25.0) -> bool:
    deadline = time.time() + timeout
    while time.time() < deadline:
        if any(s for s in store.all_snapshots().values()):
            return True
        time.sleep(0.25)
    return False


class ExpositionParser(unittest.TestCase):
    """The validity assertions are only as good as this parser, so it is tested
    directly: a parser that silently rejects real samples makes every check
    below vacuous."""

    def test_accepts_valid_samples(self):
        self.assertEqual(parse_sample("plain_metric 42"), ("plain_metric", {}, "42"))
        self.assertEqual(parse_sample("a{node=\"x\"} 1"), ("a", {"node": "x"}, "1"))
        self.assertEqual(parse_sample("a{b=\"x\",c=\"y\"} -1.5e+3"),
                         ("a", {"b": "x", "c": "y"}, "-1.5e+3"))
        self.assertEqual(parse_sample("up{node=\"n\"} +Inf")[2], "+Inf")
        self.assertEqual(parse_sample("m:v 7")[0], "m:v")

    def test_rejects_malformed_samples(self):
        for line in ["name{not=quoted} 1", "name{x=\"y\"} notanumber", "9name 1",
                     "name {x=\"y\"} 1", "name{x=\"y\"}1", "", "name extra words",
                     "name{x} 1", "name 1 2"]:
            self.assertIsNone(parse_sample(line), f"should reject: {line!r}")


class MetricsRoute(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        ctx = TestClient(app)
        cls.client = ctx.__enter__()
        cls._ctx = ctx
        cls.have_data = wait_for_collection()

    @classmethod
    def tearDownClass(cls):
        cls._ctx.__exit__(None, None, None)

    def test_returns_prometheus_content_type_with_version(self):
        response = self.client.get("/metrics")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers["content-type"],
            "text/plain; version=0.0.4; charset=utf-8",
            "a scrape cannot negotiate the exposition format without the version parameter",
        )

    def test_body_is_exposition_text_not_json(self):
        response = self.client.get("/metrics")
        self.assertNotIn("application/json", response.headers["content-type"])
        self.assertTrue(response.text.startswith("# HELP "),
                        f"expected an exposition, got: {response.text[:80]!r}")

    def test_every_sample_line_is_well_formed(self):
        self.assertTrue(self.have_data, "scheduler produced no telemetry")
        text = self.client.get("/metrics").text
        typed: set[str] = set()
        helped: set[str] = set()
        samples = 0
        for line in text.splitlines():
            if line.startswith("# TYPE "):
                typed.add(line.split()[2])
                continue
            if line.startswith("# HELP "):
                helped.add(line.split()[2])
                continue
            if not line:
                continue
            parsed = parse_sample(line)
            self.assertIsNotNone(parsed, f"unparseable sample line: {line!r}")
            name = parsed[0]
            self.assertIn(name, typed, f"sample emitted with no TYPE header: {line!r}")
            self.assertIn(name, helped, f"sample emitted with no HELP header: {line!r}")
            samples += 1
        self.assertGreater(samples, 10, "exposition carried almost no telemetry")
        self.assertGreater(len(typed), 5, "expected multiple declared metric families")

    def test_helper_and_type_headers_are_balanced(self):
        text = self.client.get("/metrics").text
        helped = {l.split()[2] for l in text.splitlines() if l.startswith("# HELP ")}
        typed = {l.split()[2] for l in text.splitlines() if l.startswith("# TYPE ")}
        self.assertEqual(helped, typed, "every metric needs exactly one HELP and one TYPE")

    def test_node_labels_match_the_collected_fleet(self):
        nodes = set()
        for line in self.client.get("/metrics").text.splitlines():
            if line.startswith("#") or not line:
                continue
            parsed = parse_sample(line)
            if parsed and "node" in parsed[1]:
                nodes.add(parsed[1]["node"])
        self.assertTrue(nodes, "no node label found on any series")
        known = set(store.all_snapshots())
        self.assertTrue(nodes <= known, f"exposition named unknown nodes: {sorted(nodes - known)}")


if __name__ == "__main__":
    unittest.main()
