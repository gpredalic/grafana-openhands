"""The agent's collection tick must stay correct when it runs concurrently.

On Blackwell one sequential collection cycle measured 2000-2770 ms against a
1.5 s push interval, because the section probes (nvidia-smi, sensors, incus,
zfs, systemctl) run one after another. The agent now runs the independent
sections on a persistent ThreadPoolExecutor. The risk of that optimisation is
correctness, not speed: a section that raises must not take the others down,
statuses must keep their meaning, the payload shape must not change, and the
pool must not be rebuilt (and leaked) per tick.

A wall-clock proof is deliberately NOT attempted here: this sandbox has no
Blackwell hardware and no real probes to parallelise, so any timing assertion
would be fake. The payload-equivalence and isolation checks below are the
honest substitute; the latency win is measured on the host (see the agent log
line `[agent] <node> {...} in <duration_ms>ms`).
"""
from __future__ import annotations

import importlib.util
import pathlib
import threading
import time
import unittest
from unittest import mock

AGENT = pathlib.Path(__file__).resolve().parents[2] / "backend" / "agent" / "host-agent.py"


def _load(name: str = "wp_host_agent_concurrency"):
    spec = importlib.util.spec_from_file_location(name, AGENT)
    assert spec and spec.loader
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class Args:
    node_id = "concurrency-probe"
    server = ""
    token = ""
    interval = 1.5
    port = 8091
    agent_host = "127.0.0.1"
    insecure = False
    ca_bundle = ""
    bmc_host = ""
    bmc_user = ""
    bmc_password = ""
    bmc_interface = "lanplus"
    redfish_url = ""
    redfish_user = ""
    redfish_password = ""
    pin = ""
    no_serve = True


SECTION_ORDER = ("system", "thermals", "gpus", "bmc", "incus", "services")


class Concurrency(unittest.TestCase):
    def setUp(self):
        self.mod = _load()
        self.agent = self.mod.Agent(Args())
        self.addCleanup(self.agent.shutdown)

    def _stub(self, name: str, delay: float = 0.0):
        def collector(cfg):
            if delay:
                time.sleep(delay)
            return self.mod.result("ok", name, f"{name} stub", {"stub": name}, [f"{name} probe"])
        return collector

    def _stubs(self, overrides: dict | None = None) -> dict:
        """Patchable module attributes: the collectors are collect_<section>."""
        stubs = {f"collect_{name}": self._stub(name) for name in SECTION_ORDER}
        stubs.update(overrides or {})
        return stubs

    def test_concurrency_does_not_change_the_payload(self):
        """All sections appear with the same shape and statuses as sequentially."""
        with mock.patch.multiple(self.mod, **self._stubs()):
            snap = self.agent.collect()
        self.assertEqual(sorted(snap["sections"]), sorted(SECTION_ORDER),
                         "every section must still appear after parallelisation")
        for name in SECTION_ORDER:
            section = snap["sections"][name]
            self.assertEqual(section["status"], "ok")
            self.assertEqual(section["source"], name)
            self.assertEqual(section["data"], {"stub": name})
            self.assertEqual(section["attempted"], [f"{name} probe"])
        self.assertIn("duration_ms", snap)
        self.assertIn("agent", snap)
        self.assertEqual(snap["agent"]["hostname"], self.mod.socket.gethostname())

    def test_one_raising_collector_does_not_lose_the_others(self):
        """Per-section error handling survives: one failure becomes an error
        section; every other section still reports its data."""
        def boom(cfg):
            raise RuntimeError("probe exploded")
        with mock.patch.multiple(self.mod, **self._stubs({"collect_gpus": boom})):
            snap = self.agent.collect()
        self.assertEqual(sorted(snap["sections"]), sorted(SECTION_ORDER))
        gpus = snap["sections"]["gpus"]
        self.assertEqual(gpus["status"], "error")
        self.assertIn("probe exploded", gpus["message"])
        self.assertEqual(gpus["source"], "gpus")
        for name in SECTION_ORDER:
            if name != "gpus":
                self.assertEqual(snap["sections"][name]["status"], "ok",
                                 f"{name} must survive a sibling's failure")

    def test_the_pool_is_reused_across_ticks_not_rebuilt(self):
        """A tick must not pay thread-spawn cost, and must not leak a pool."""
        with mock.patch.multiple(self.mod, **self._stubs()):
            self.agent.collect()
            first = self.agent._pool
            self.agent.collect()
            self.assertIs(self.agent._pool, first,
                          "the pool must persist across ticks")
            # the same worker threads serve both ticks: no respawn per tick
            self.assertGreaterEqual(len(self.agent._pool._threads), 1)

    def test_sections_actually_run_concurrently(self):
        """The stubs overlap: total wall time is ~max(delay), not the sum.

        This is a structural check on the pool (stub delays are artificial),
        not a measurement of the real probes — the real win is measured on the
        host via the agent log's duration_ms.
        """
        delay = 0.15
        with mock.patch.multiple(self.mod, **self._stubs({
                f"collect_{name}": self._stub(name, delay) for name in SECTION_ORDER})):
            started = time.time()
            snap = self.agent.collect()
            elapsed = time.time() - started
        self.assertEqual(len(snap["sections"]), len(SECTION_ORDER))
        # sequential would be >= 6 * delay; parallel is ~delay plus overhead.
        self.assertLess(elapsed, delay * 3,
                        f"sections did not overlap: {elapsed:.2f}s for 6 x {delay}s stubs")


class BmcFastPath(unittest.TestCase):
    """An unconfigured BMC must not spawn ipmitool at all."""

    def setUp(self):
        self.mod = _load("wp_host_agent_bmc_fastpath")

    def test_unconfigured_bmc_skips_every_subprocess(self):
        with mock.patch.object(self.mod, "_ipmi_device_present", return_value=False), \
             mock.patch.object(self.mod.subprocess, "run") as run, \
             mock.patch.object(self.mod.shutil, "which") as which:
            section = self.mod.collect_bmc({"bmc_host": "", "bmc_user": "", "bmc_password": "",
                                            "bmc_interface": "lanplus", "redfish_url": "",
                                            "redfish_user": "", "redfish_password": ""})
        run.assert_not_called()
        which.assert_not_called()
        self.assertEqual(section["status"], "unavailable")
        self.assertEqual(section["source"], "none")
        self.assertIn("not configured", section["message"])
        self.assertEqual(section["attempted"], [],
                         "nothing was probed, so attempted must claim nothing")
        self.assertEqual(section["data"], {"sensors": [], "fans": [], "temperatures": [],
                                           "power": [], "health": {}})

    def test_a_configured_bmc_still_probes(self):
        """The fast path must not swallow a real BMC: with a host set, the
        collector still runs (ipmitool presence and run are stubbed here)."""
        with mock.patch.object(self.mod, "_ipmi_device_present", return_value=False), \
             mock.patch.object(self.mod, "has", return_value=True), \
             mock.patch.object(self.mod, "run", return_value=(1, "", "stubbed")) as run:
            section = self.mod.collect_bmc({"bmc_host": "10.0.0.9", "bmc_user": "admin",
                                            "bmc_password": "", "bmc_interface": "lanplus",
                                            "redfish_url": "", "redfish_user": "",
                                            "redfish_password": ""})
        self.assertTrue(run.called, "a configured BMC must still be probed")
        self.assertIn(section["status"], ("unavailable", "ok"))

    def test_device_present_keeps_the_legacy_attempt_list(self):
        """With /dev/ipmi* present the old behaviour (attempt list naming
        ipmitool/redfish) is preserved, so the fast path only changes the
        truly-unconfigured case."""
        with mock.patch.object(self.mod, "_ipmi_device_present", return_value=True), \
             mock.patch.object(self.mod, "run", return_value=(1, "", "stubbed")):
            section = self.mod.collect_bmc({"bmc_host": "", "bmc_user": "", "bmc_password": "",
                                            "bmc_interface": "lanplus", "redfish_url": "",
                                            "redfish_user": "", "redfish_password": ""})
        self.assertEqual(section["status"], "unavailable")
        self.assertEqual(section["attempted"], ["ipmitool sensor", "redfish"])


if __name__ == "__main__":
    unittest.main()