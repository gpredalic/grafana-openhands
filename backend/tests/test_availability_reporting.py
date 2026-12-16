"""Availability must be reported as measured, with a reason the UI can label.

`unavailable` covers four different operator problems — the binary is absent, the
host is down, nobody configured the endpoint, the agent has not pushed yet. A
single status string plus message inference let the dashboard print "TOOL MISSING"
for an unreachable host, so operators went hunting for packages on a machine that
was simply offline.

These tests exercise the real classifiers and the real payload builders. The only
thing replaced is the network: a BMC/agent/ssh round trip depends on hosts that do
not exist here, and the assertion being made is about what the collector *says*
about them, not about how long the OS takes to refuse.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import asyncio
import os
import tempfile
import time
import unittest

os.environ.setdefault(
    "WP_DB_PATH",
    os.path.join(tempfile.mkdtemp(prefix="wp-availability-"), "availability.db"),
)

from app import main as app_main  # noqa: E402
from app.collectors import bmc as bmc_module  # noqa: E402
from app.collectors.shell import (  # noqa: E402
    ENDPOINT_UNREACHABLE,
    NOT_CONFIGURED,
    NO_DATA_YET,
    TOOL_MISSING,
    UNAVAILABLE,
    CollectorResult,
    failure_reason,
)
from app.ws import Client  # noqa: E402

SECTIONS = ("system", "thermals", "gpus", "bmc", "incus", "services")


def _section(status: str, **extra) -> dict:
    payload = {"status": status, "source": "test", "message": "", "data": {}, "attempted": []}
    payload.update(extra)
    return payload


class SharedReasonClassifier(unittest.TestCase):
    """The message-based fallback must separate a dead endpoint from a missing tool."""

    def test_unreachable_endpoint_reads_as_endpoint_not_tool(self):
        for message in ("ssh: connect to host 192.168.50.121 port 22: Connection refused",
                        "incus could not connect to server",
                        "ipmitool: Error: Unable to Get Channel Cipher Suites (timed out)"):
            result = CollectorResult(UNAVAILABLE, "probe", message).as_dict()
            self.assertEqual(result.get("reason"), ENDPOINT_UNREACHABLE, message)

    def test_absent_binary_reads_as_tool_missing(self):
        result = CollectorResult(UNAVAILABLE, "incus", "incus: command not found").as_dict()
        self.assertEqual(result.get("reason"), TOOL_MISSING)

    def test_explicit_reason_wins_over_message_inference(self):
        # A node with no agent yet says "no agent push received" — message
        # inference alone would call that endpoint_unreachable.
        result = CollectorResult(UNAVAILABLE, "host-agent", "no agent push received yet",
                                 reason=NO_DATA_YET).as_dict()
        self.assertEqual(result.get("reason"), NO_DATA_YET)

    def test_ok_results_carry_no_reason(self):
        self.assertNotIn("reason", CollectorResult().as_dict())

    def test_every_reason_the_backend_emits_is_a_known_vocabulary_value(self):
        known = {TOOL_MISSING, ENDPOINT_UNREACHABLE, NOT_CONFIGURED, NO_DATA_YET}
        for message in ("command not found", "connection refused", "no route to host"):
            self.assertIn(failure_reason(message), known)


class UnconfiguredBmc(unittest.IsolatedAsyncioTestCase):
    """An empty BMC form must not read as a broken tool or a dead host."""

    async def test_unconfigured_bmc_reports_not_configured(self):
        node = {"id": "no-bmc", "host": "192.168.50.121", "mode": "agent_push",
                "bmc_host": "", "bmc_user": "", "redfish_url": ""}
        result = (await bmc_module.collect_bmc(node)).as_dict()
        self.assertEqual(result["status"], UNAVAILABLE)
        self.assertEqual(result.get("reason"), NOT_CONFIGURED)


class SchedulerBuiltSnapshots(unittest.TestCase):
    """The snapshots the scheduler builds for unreachable nodes carry reasons."""

    def test_ssh_gate_failure_marks_the_endpoint_down(self):
        node = {"id": "ssh-dead", "host": "192.168.50.202", "ssh_port": 22, "mode": "ssh"}
        snapshot = app_main._ssh_unreachable_snapshot(node, time.time(),
                                                      "ssh endpoint unreachable (tcp refused)",
                                                      ["tcp:192.168.50.202:22"])
        for name in SECTIONS:
            payload = snapshot["sections"][name]
            self.assertEqual(payload["status"], UNAVAILABLE)
            self.assertEqual(payload.get("reason"), ENDPOINT_UNREACHABLE, name)

    def test_agent_poll_failure_marks_the_endpoint_down(self):
        node = {"id": "ai-dev", "host": "192.168.50.121", "agent_port": 8091,
                "mode": "agent_poll"}
        snapshot = app_main._poll_unavailable(node, "http://192.168.50.121:8091/telemetry.json",
                                              "connect timeout", ["GET /telemetry.json"],
                                              time.time())
        self.assertTrue(snapshot["poll_failed"])
        for name in SECTIONS:
            self.assertEqual(snapshot["sections"][name].get("reason"), ENDPOINT_UNREACHABLE, name)

    def test_agent_push_without_a_first_frame_marks_no_data_yet(self):
        # The real path: an enabled agent_push node with nothing in agenthub.
        node = {"id": "vibe-workspace", "host": "192.168.50.41", "mode": "agent_push",
                "enabled": 1, "is_default": 0, "agent_token": "t", "agent_port": 8091}
        app_main.agenthub.drop(node["id"])
        snapshot = asyncio.run(app_main._node_snapshot(node, time.time()))
        self.assertIsNotNone(snapshot, "an agent node with no push must still get a snapshot")
        for name in SECTIONS:
            payload = snapshot["sections"][name]
            self.assertEqual(payload["status"], UNAVAILABLE, name)
            self.assertEqual(payload.get("reason"), NO_DATA_YET, name)
        app_main.store.forget(node["id"])
        app_main.agenthub.drop(node["id"])


class LivenessAndCoverage(unittest.TestCase):
    def setUp(self):
        self._saved = dict(app_main.store.all_snapshots())

    def tearDown(self):
        for node_id in list(app_main.store.nodes()):
            app_main.store.forget(node_id)
        for node_id, snapshot in self._saved.items():
            app_main.store.set_snapshot(node_id, snapshot)

    def _seed_fleet(self) -> list[dict]:
        now = time.time()
        nodes = [
            {"id": "test-node", "mode": "local", "enabled": 1},
            {"id": "ai-dev", "mode": "agent_poll", "enabled": 1},
            {"id": "vibe-workspace", "mode": "agent_push", "enabled": 1},
            {"id": "paused-node", "mode": "local", "enabled": 0},
        ]
        app_main.store.set_snapshot("test-node", {
            "node_id": "test-node", "ts": now,
            "sections": {"system": _section("ok", data={"cpu_load_percent": 12.0})},
        })
        # A host that is down still gets a fresh frame — that is what makes it
        # *silently* down rather than missing, and coverage must catch it.
        app_main.store.set_snapshot("ai-dev", {
            "node_id": "ai-dev", "ts": now,
            "sections": {name: _section(UNAVAILABLE, reason=ENDPOINT_UNREACHABLE,
                                        message="192.168.50.121:8091 connect timeout")
                         for name in SECTIONS},
        })
        # An agent whose last push aged out is stale, not absent: it has real
        # hardware data and stays usable.
        app_main.store.set_snapshot("vibe-workspace", {
            "node_id": "vibe-workspace", "ts": now,
            "sections": {"system": _section("stale", message="last agent push 47s ago")},
        })
        app_main.store.set_snapshot("paused-node", {
            "node_id": "paused-node", "ts": now,
            "sections": {"system": _section("ok")},
        })
        return nodes

    def test_a_frame_of_unavailable_sections_is_not_live(self):
        now = time.time()
        snapshot = {"node_id": "ai-dev", "ts": now,
                    "sections": {name: _section(UNAVAILABLE, reason=ENDPOINT_UNREACHABLE)
                                 for name in SECTIONS}}
        self.assertFalse(app_main._node_is_live(snapshot, now),
                         "an all-unavailable frame must not count as reporting")

    def test_stale_data_still_counts_as_reporting(self):
        now = time.time()
        snapshot = {"node_id": "vibe", "ts": now, "sections": {"system": _section("stale")}}
        self.assertTrue(app_main._node_is_live(snapshot, now))

    def test_a_frame_older_than_two_ticks_is_not_reporting(self):
        snapshot = {"node_id": "old", "ts": time.time() - 10 * app_main.TICK_SECONDS,
                    "sections": {"system": _section("ok")}}
        self.assertFalse(app_main._node_is_live(snapshot, time.time()))

    def test_coverage_separates_enabled_from_reporting(self):
        nodes = self._seed_fleet()
        coverage = app_main._fleet_coverage(nodes, time.time())
        self.assertEqual(coverage["configured"], 4)
        self.assertEqual(coverage["enabled"], 3, "a disabled node is not a coverage gap")
        self.assertEqual(coverage["live"], 2)
        self.assertEqual(coverage["silent_nodes"], ["ai-dev"])

    def test_tick_payload_carries_coverage_and_the_down_host(self):
        nodes = self._seed_fleet()
        client = Client(ws=object(), nodes={n["id"] for n in nodes})
        payload = app_main._tick_payload(client, nodes)
        coverage = payload["coverage"]
        # a paused node is not a coverage gap, and a down host is not "collected"
        self.assertEqual(coverage["enabled"], 3, coverage)
        self.assertEqual(coverage["live"], 2, coverage)
        self.assertEqual(coverage["silent_nodes"], ["ai-dev"], coverage)
        # the reason survives onto the wire so the UI can say "host down"
        self.assertEqual(payload["snapshots"]["ai-dev"]["sections"]["system"]["reason"],
                         ENDPOINT_UNREACHABLE)

    def test_down_host_still_reaches_the_client_instead_of_disappearing(self):
        nodes = self._seed_fleet()
        client = Client(ws=object(), nodes={n["id"] for n in nodes})
        payload = app_main._tick_payload(client, nodes)
        self.assertIn("ai-dev", payload["snapshots"],
                      "an unreachable host must render as down, not be dropped from the fleet")
        # and its health must not be green
        self.assertIn(payload["health"]["ai-dev"]["severity"], ("warn", "crit"))

    def test_health_endpoint_reports_coverage_not_just_enabled_ids(self):
        nodes = self._seed_fleet()
        saved = app_main.db.list_nodes

        async def list_nodes(redact=True):
            return [dict(n) for n in nodes]

        app_main.db.list_nodes = list_nodes
        try:
            report = asyncio.run(app_main.health())
        finally:
            app_main.db.list_nodes = saved
        self.assertEqual(report["coverage"]["live"], 2)
        self.assertEqual(report["coverage"]["silent_nodes"], ["ai-dev"])
        self.assertEqual(report["collected_live"], ["test-node", "vibe-workspace"])
        self.assertNotIn("ai-dev", report["collected_live"],
                         "`collected` is a has-ever-been-seen list; the live list is not")


class CadenceAccounting(unittest.TestCase):
    """The advertised refresh rate must be the measured one."""

    def test_stats_expose_measured_cadence_and_deadline_misses(self):
        for key in ("duration_seconds", "overrun_ticks", "slow_ticks",
                    "deadline_interval_seconds", "deadline_slack_seconds",
                    "deadline_missed_last", "deadline_overrun_seconds", "broadcast_seconds"):
            self.assertIn(key, app_main._tick_stats, f"missing cadence counter: {key}")

    def test_legacy_tick_overruns_now_means_deadline_misses(self):
        # It used to count ticks whose *collection* took >2x the interval, which
        # under-reported because the schedule then slipped without a counter move.
        before = app_main._tick_stats["overrun_ticks"]
        original = app_main.db.list_nodes

        async def slow_nodes(redact=True):
            await asyncio.sleep(app_main.TICK_SECONDS * 1.4)
            return []

        async def noop_broadcast(*args, **kwargs):
            return None

        saved_broadcast = app_main.hub.broadcast
        app_main.db.list_nodes = slow_nodes
        app_main.hub.broadcast = noop_broadcast
        try:
            asyncio.run(app_main.tick())
            asyncio.run(app_main.tick())
        finally:
            app_main.db.list_nodes = original
            app_main.hub.broadcast = saved_broadcast

        self.assertGreater(app_main._tick_stats["overrun_ticks"], before,
                           "two deadline-missing ticks must be counted")
        self.assertGreater(app_main._tick_stats["deadline_interval_seconds"],
                           app_main.TICK_SECONDS * 1.2,
                           "start-to-start interval should reflect the overrun")


if __name__ == "__main__":
    unittest.main(verbosity=2)
