"""The standalone agent must never replay old hardware data as if it were live.

host-agent.py backs off after a failed BMC probe so one dead management
controller cannot stretch every 1.5s collection. The risk of that optimisation
is honesty: a BMC that worked and then went dark has a previous snapshot full of
plausible fan RPMs, and copying it verbatim renders up to BMC_RETRY_SECONDS of
stale readings on a thermal card as a fresh "ok".
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import importlib.util
import pathlib
import time
import unittest
from unittest import mock

AGENT = pathlib.Path(__file__).resolve().parents[2] / "backend" / "agent" / "host-agent.py"


def _load():
    spec = importlib.util.spec_from_file_location("wp_host_agent_backoff", AGENT)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class Args:
    node_id = "backoff-probe"
    interval = 1.5
    bmc_host = "192.168.50.200"
    bmc_user = "admin"
    bmc_password = ""
    bmc_interface = "lanplus"
    redfish_url = ""
    redfish_user = ""
    redfish_password = ""
    pin = ""


class AgentBackoff(unittest.TestCase):
    def setUp(self):
        self.mod = _load()
        self.agent = self.mod.Agent(Args())

    def _with_previous(self, section: dict) -> None:
        self.agent.snapshot = {"sections": {"bmc": section}}
        self.agent.collected_at = time.time() - 15

    def test_no_previous_data_reports_unavailable_not_fake_numbers(self):
        self.agent.bmc_backoff_until = time.time() + 10
        section = self.agent._bmc_backoff_section()
        self.assertEqual(section["status"], "unavailable")
        self.assertEqual(section["data"], {}, "must not invent readings")
        self.assertIn("paused", section["message"])

    def test_previous_ok_readings_are_demoted_to_stale(self):
        live = {"status": "ok", "source": "ipmitool", "message": "",
                "attempted": ["ipmitool sensor"],
                "data": {"fans": [{"name": "FAN1", "value": 4200.0}], "sensors": [],
                         "temperatures": [], "power": [], "health": {}}}
        self._with_previous(live)
        self.agent.bmc_backoff_until = time.time() + 10
        section = self.agent._bmc_backoff_section()
        self.assertEqual(section["status"], "stale",
                         "a replayed reading must not be presented as live")
        self.assertIn("paused", section["message"])
        self.assertIn("15s", section["message"], "the UI should be able to say how old it is")

    def test_collect_keeps_the_backoff_window_respected(self):
        """The whole point: a paused BMC must not re-run ipmitool."""
        calls: list[str] = []
        original = self.mod.collect_bmc

        def counting(cfg):
            calls.append("bmc")
            return original(cfg)

        self.mod.collect_bmc = counting
        try:
            self.agent.bmc_backoff_until = time.time() + 30
            self.agent.collect()
            self.assertEqual(calls, [], "collect() must skip BMC inside the window")
            snap_bmc = self.agent.snapshot["sections"]["bmc"]
            self.assertIn(snap_bmc["status"], ("stale", "unavailable"))
        finally:
            self.mod.collect_bmc = original

    def test_a_failed_probe_arms_the_window(self):
        """Back-off only helps if the failure path actually sets it."""
        self.agent.bmc_backoff_until = 0.0
        before = time.time()
        self.agent.collect()          # BMC host is unroutable in Args
        self.assertGreater(self.agent.bmc_backoff_until, before,
                           "a failed BMC probe must arm the back-off")

    def test_window_expiry_clears_and_recollects(self):
        self.agent.bmc_backoff_until = time.time() - 1
        calls: list[str] = []
        original = self.mod.collect_bmc

        def counting(cfg):
            calls.append("bmc")
            return original(cfg)

        self.mod.collect_bmc = counting
        try:
            self.agent.collect()
            self.assertEqual(calls, ["bmc"], "an expired window must re-attempt collection")
        finally:
            self.mod.collect_bmc = original


class UnconfiguredBmcStaysStable(unittest.TestCase):
    """A host with no BMC must not accumulate a pause sentence every tick.

    Live on test-node: bmc.message reached 22,829 characters / 340
    repeats of "BMC collection paused after a failed probe". Two causes, both
    fixed here: collect() armed the back-off for *any* non-ok bmc status (the
    fast path's "not configured" unavailable included it), and
    _bmc_backoff_section prepended a new pause sentence onto the previous tick's
    message instead of replacing it.
    """

    def setUp(self):
        self.mod = _load()

    class Args:
        node_id = "no-bmc"
        interval = 1.5
        bmc_host = ""
        bmc_user = ""
        bmc_password = ""
        bmc_interface = "lanplus"
        redfish_url = ""
        redfish_user = ""
        redfish_password = ""
        pin = ""

    def _agent(self):
        agent = self.mod.Agent(self.Args())
        self.addCleanup(agent.shutdown)
        return agent

    def test_not_configured_does_not_arm_the_backoff(self):
        agent = self._agent()
        with mock.patch.object(self.mod, "_ipmi_device_present", return_value=False):
            agent.collect()
        self.assertEqual(agent.bmc_backoff_until, 0.0,
                         "an unconfigured BMC is not a failed probe")
        section = agent.snapshot["sections"]["bmc"]
        self.assertEqual(section["status"], "unavailable")
        self.assertEqual(section.get("reason"), "not_configured")
        self.assertIn("not configured", section["message"])

    def test_message_stays_stable_over_many_ticks(self):
        agent = self._agent()
        with mock.patch.object(self.mod, "_ipmi_device_present", return_value=False):
            for _ in range(50):
                agent.collect()
        section = agent.snapshot["sections"]["bmc"]
        self.assertIn("not configured", section["message"],
                      "the correct message must not be buried under pause sentences")
        self.assertNotIn("paused", section["message"])
        self.assertLess(len(section["message"]), 200)
        self.assertEqual(agent.bmc_backoff_until, 0.0)

    def test_real_failure_still_arms_the_backoff(self):
        agent = self._agent()
        agent.cfg["bmc_host"] = "192.168.50.200"   # configured, but unreachable here
        before = time.time()
        with mock.patch.object(self.mod, "has", return_value=False), \
             mock.patch.object(self.mod, "_ipmi_device_present", return_value=False):
            agent.collect()
        self.assertGreater(agent.bmc_backoff_until, before,
                           "a genuine failure must still arm the back-off")

    def test_pause_message_does_not_grow_across_ticks(self):
        """Backed by a real failure: replaying the paused section many times must
        keep bmc.message bounded (no prepend-per-tick accumulation)."""
        agent = self._agent()
        agent.snapshot = {"sections": {"bmc": {
            "status": "ok", "source": "ipmitool", "message": "all fans nominal",
            "attempted": ["ipmitool sensor"],
            "data": {"sensors": [], "fans": [], "temperatures": [], "power": [], "health": {}}}},
            "ts": time.time()}
        agent.collected_at = time.time() - 15
        agent.bmc_backoff_until = time.time() + 30
        lengths = []
        for _ in range(30):
            section = agent._bmc_backoff_section()
            lengths.append(len(section["message"]))
            self.assertIn("paused", section["message"])
            self.assertEqual(section["message"].count("paused"), 1,
                             "the pause sentence must not repeat")
            self.assertEqual(section["attempted"].count("ipmitool sensor (paused)"), 1,
                             "attempted must not accumulate one entry per tick")
        self.assertEqual(len(set(lengths)), 1, f"message length drifted across ticks: {lengths}")


if __name__ == "__main__":
    unittest.main()
