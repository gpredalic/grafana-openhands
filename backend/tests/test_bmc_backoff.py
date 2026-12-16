"""A dead BMC must not dominate the refresh cadence.

Measured on this host: one unreachable Redfish endpoint made every tick ~3s
while the UI advertised a 1.5s refresh. The collector now backs off after a
failed probe and confirms reachability with a cheap TCP check each tick.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import time
import unittest
from unittest import mock

from app.collectors import bmc as bmc_module
from app.collectors.shell import ERROR, OK, UNAVAILABLE

DEAD_NODE = {
    "id": "bw", "host": "127.0.0.1",
    "bmc_host": "192.168.50.200", "bmc_user": "admin", "bmc_password": "",
    "bmc_interface": "lanplus",
    "redfish_url": "https://192.168.50.200/redfish/v1/Systems",
}
GOOD_DATA = {"sensors": [{"name": "Fan1", "value": 1200.0, "raw": "1200", "unit": "RPM",
                          "state": "ns", "entity": "", "kind": "fan"}],
             "fans": [], "temperatures": [], "power": [], "health": {}}


class Backoff(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        bmc_module._backoff.clear()
        self.addCleanup(bmc_module._backoff.clear)

    async def _fail(self, message="Connection timed out", status=ERROR):
        with mock.patch.object(bmc_module, "_ipmitool",
                               return_value=([], {}, [message], False)), \
             mock.patch.object(bmc_module, "_redfish",
                               return_value=([], {}, [message], False)):
            return await bmc_module.collect_bmc(DEAD_NODE)

    async def _succeed(self):
        with mock.patch.object(bmc_module, "_ipmitool",
                               return_value=(GOOD_DATA["sensors"], {}, [], True)), \
             mock.patch.object(bmc_module, "_redfish",
                               return_value=([], {}, [], False)):
            return await bmc_module.collect_bmc(DEAD_NODE)

    async def test_first_failure_reports_the_real_error(self):
        result = await self._fail()
        self.assertEqual(result.status, ERROR)
        self.assertIn("Connection timed out", result.message)

    async def test_second_attempt_within_the_window_is_fast_and_names_the_wait(self):
        await self._fail()
        started = time.time()
        result = await self._fail()   # must NOT run the expensive probes again
        elapsed = time.time() - started
        self.assertLess(elapsed, 0.5, f"back-off did not short-circuit: {elapsed:.2f}s")
        self.assertEqual(result.status, ERROR)
        self.assertIn("next full probe in", result.message)
        self.assertEqual(result.attempted, ["ipmitool/redfish (paused)"],
                         "inside a window nothing is dialled; attempted must not claim otherwise")

    async def test_probe_success_at_window_expiry_ends_the_penalty(self):
        """Recovery must not wait for the whole window: the first probe that
        answers restores real collection on that same tick."""
        await self._fail()
        self._expire()
        with mock.patch.object(bmc_module, "_tcp_probe", return_value=True), \
             mock.patch.object(bmc_module, "_ipmitool",
                               return_value=(GOOD_DATA["sensors"], {}, [], True)), \
             mock.patch.object(bmc_module, "_redfish", return_value=([], {}, [], False)):
            result = await bmc_module.collect_bmc(DEAD_NODE)
        self.assertEqual(result.status, OK, "a BMC that answers the probe must be re-read now")
        self.assertEqual(bmc_module._backoff, {}, "success must clear the penalty")

    def _expire(self):
        """Force the penalty window to have just elapsed."""
        key = next(iter(bmc_module._backoff))
        resume_at, last_error, window = bmc_module._backoff[key]
        bmc_module._backoff[key] = (time.time() - 0.01, last_error, window)

    async def test_successful_collection_clears_any_penalty(self):
        await self._fail()
        self.assertTrue(bmc_module._backoff, "expected a penalty after failure")
        self._expire()
        result = await self._succeed_with_probe()
        self.assertEqual(result.status, OK)
        self.assertEqual(bmc_module._backoff, {})

    async def _succeed_with_probe(self):
        with mock.patch.object(bmc_module, "_tcp_probe", return_value=True):
            return await self._succeed()

    async def test_missing_tool_does_not_get_penalised(self):
        """"ipmitool not installed" costs nothing to re-check: installing the
        tool must take effect on the next tick, not 20s later."""
        with mock.patch.object(bmc_module, "_ipmitool",
                               return_value=([], {}, ["ipmitool not installed"], False)), \
             mock.patch.object(bmc_module, "_redfish",
                               return_value=([], {}, ["ipmitool not installed"], False)):
            result = await bmc_module.collect_bmc(DEAD_NODE)
        self.assertNotEqual(result.status, OK)
        self.assertEqual(bmc_module._backoff, {},
                         "a missing tool must not enter back-off")

    async def test_backoff_is_keyed_by_bmc_config_not_node_id(self):
        """Editing the host in the modal must clear the penalty against the old
        target rather than making the user wait out a stale timer."""
        await self._fail()
        self.assertTrue(bmc_module._backoff)
        edited = {**DEAD_NODE, "bmc_host": "192.168.50.201",
                  "redfish_url": "https://192.168.50.201/redfish/v1/Systems"}
        with mock.patch.object(bmc_module, "_ipmitool",
                               return_value=(GOOD_DATA["sensors"], {}, [], True)), \
             mock.patch.object(bmc_module, "_redfish", return_value=([], {}, [], False)):
            result = await bmc_module.collect_bmc(edited)
        self.assertEqual(result.status, OK, "a new BMC target must be probed immediately")

    async def test_unconfigured_bmc_is_not_penalised(self):
        with mock.patch.object(bmc_module, "_ipmitool", return_value=([], {}, [], False)), \
             mock.patch.object(bmc_module, "_redfish", return_value=([], {}, [], False)):
            result = await bmc_module.collect_bmc({**DEAD_NODE, "bmc_host": "", "redfish_url": ""})
        self.assertEqual(result.status, UNAVAILABLE)
        self.assertIn("not configured", result.message)
        self.assertEqual(bmc_module._backoff, {})


BMC_WINDOW = 20.0


class ReachabilityGate(unittest.IsolatedAsyncioTestCase):
    """A back-off window must bound cost on *both* retry paths.

    The window has two edges and each one needs its own guard:
      * inside the window  -> do not re-run the expensive probes
      * at window expiry   -> do not blindly re-run them either; the retry
        itself used to put a full connect timeout back on every tick
    """

    def setUp(self):
        bmc_module._backoff.clear()
        self.addCleanup(bmc_module._backoff.clear)

    def _patch(self, warning="ipmitool sensor: timed out after 6s", ok=False):
        sensors = GOOD_DATA["sensors"] if ok else []
        ipmi = mock.patch.object(bmc_module, "_ipmitool",
                                 return_value=(sensors, {}, [] if ok else [warning], ok))
        rf = mock.patch.object(bmc_module, "_redfish",
                               return_value=([], {}, [] if ok else [warning], ok))
        return ipmi, rf

    async def test_inside_the_window_the_collectors_are_not_called(self):
        """Call counts, not wall-clock: the cheap TCP probe has its own budget."""
        await self._collect()
        self.assertTrue(bmc_module._backoff, "an unreachable BMC must be penalised")
        ipmi, rf = self._patch()
        with ipmi as m_ipmi, rf as m_rf:
            await self._collect()
        self.assertEqual(m_ipmi.call_count, 0, "ipmitool re-ran inside the window")
        self.assertEqual(m_rf.call_count, 0, "Redfish re-ran inside the window")

    async def test_tcp_answering_bmc_still_decays_across_attempts(self):
        """A BMC that answers TCP but never serves a reading must decay too.

        The expiry probe cannot help this case: the handshake succeeds, so the
        full collectors run and pay their command timeout. If that path reset the
        window to the base value the BMC cost ~2s of every 20s forever, which is
        what stretched ticks to 4.1s p99 when two such hosts were registered.
        """
        cap = bmc_module.BMC_RETRY_MAX_SECONDS
        windows = []
        for _ in range(6):
            # probe True => the gate always lets the expensive attempt run.
            with mock.patch.object(bmc_module, "_tcp_probe", return_value=True):
                await self._collect()
            key = next(iter(bmc_module._backoff))
            windows.append(bmc_module._backoff[key][2])
            # force the next call into the "window expired" branch
            bmc_module._backoff[key] = (time.time() - 0.01, "timed out", windows[-1])
        self.assertEqual(windows, [min(BMC_WINDOW * 2 ** i, cap) for i in range(6)],
                         f"windows did not decay across full attempts: {windows}")
        self.assertEqual(windows[-1], cap)

    async def test_expiry_with_a_dead_bmc_still_skips_the_collectors(self):
        """The gate's whole purpose: window expiry must not re-pay a timeout.

        Regression this pins: with only a bare bmc_host configured, the expiry
        branch probed nothing and fell through to a full Redfish dial, so every
        window put ~1.9s back on a 1.5s tick.
        """
        await self._collect()
        key = next(iter(bmc_module._backoff))
        bmc_module._backoff[key] = (time.time() - 0.01, "timed out", BMC_WINDOW)
        with mock.patch.object(bmc_module, "_tcp_probe", return_value=False), \
             mock.patch.object(bmc_module, "_ipmitool") as m_ipmi, \
             mock.patch.object(bmc_module, "_redfish") as m_rf:
            result = await bmc_module.collect_bmc(DEAD_NODE)
        self.assertEqual((m_ipmi.call_count, m_rf.call_count), (0, 0),
                         "a failing probe must short-circuit the expensive calls")
        self.assertTrue(bmc_module._backoff, "a failing probe must re-arm the penalty")
        self.assertEqual(result.status, ERROR)

    async def test_expiry_with_a_reachable_bmc_retries_immediately(self):
        """Back-off must not be a 20s blindness window: if the BMC answers the
        probe, the very next collection is a real one."""
        await self._collect()
        key = next(iter(bmc_module._backoff))
        bmc_module._backoff[key] = (time.time() - 0.01, "timed out", BMC_WINDOW)
        with mock.patch.object(bmc_module, "_tcp_probe", return_value=True), \
             mock.patch.object(bmc_module, "_ipmitool",
                               return_value=(GOOD_DATA["sensors"], {}, [], True)) as m_ipmi, \
             mock.patch.object(bmc_module, "_redfish", return_value=([], {}, [], False)):
            result = await bmc_module.collect_bmc(DEAD_NODE)
        self.assertEqual(m_ipmi.call_count, 1, "a live BMC must be re-read at expiry")
        self.assertEqual(result.status, OK)
        self.assertEqual(bmc_module._backoff, {}, "success clears the penalty")

    async def test_gate_probes_the_endpoint_the_collector_will_dial(self):
        """The probe only saves time if it predicts the expensive call.

        Regression: with only a bare bmc_host configured (no Redfish URL), the
        collector derived https://<host> and dialled it, while the gate probed
        nothing — so every window expiry paid the full connect timeout.
        """
        cfg = {"host": "192.168.50.200", "redfish_url": "", "user": "admin"}
        self.assertEqual(bmc_module._probe_host(cfg), "192.168.50.200",
                         "a derived Redfish endpoint must still be gated")

    async def test_inside_the_window_nothing_is_probed_at_all(self):
        """A per-tick TCP probe costs 300ms forever, which is the same jitter
        the back-off was meant to remove, just one level down."""
        await self._collect()
        with mock.patch.object(bmc_module, "_tcp_probe") as m_probe, \
             mock.patch.object(bmc_module, "_ipmitool") as m_ipmi:
            result = await bmc_module.collect_bmc(DEAD_NODE)
        self.assertEqual(m_probe.call_count, 0, "the window must cost nothing")
        self.assertEqual(m_ipmi.call_count, 0)
        self.assertEqual(result.attempted, ["ipmitool/redfish (paused)"],
                         "must not claim a probe that never happened")

    async def test_repeated_failures_double_the_window_up_to_a_cap(self):
        """One dead BMC should drift to a few probes per minute, not one per 20s."""
        window = bmc_module.BMC_RETRY_SECONDS
        await self._collect()          # arms the first penalty
        seen = []
        for _ in range(6):
            key = next(iter(bmc_module._backoff))
            bmc_module._backoff[key] = (time.time() - 0.01, "timed out", window)
            with mock.patch.object(bmc_module, "_tcp_probe", return_value=False), \
                 mock.patch.object(bmc_module, "_ipmitool",
                                   return_value=([], {}, ["timed out"], False)), \
                 mock.patch.object(bmc_module, "_redfish",
                                   return_value=([], {}, ["unreachable"], False)):
                await bmc_module.collect_bmc(DEAD_NODE)
            _, _, window = bmc_module._backoff[key]
            seen.append(window)
        base = bmc_module.BMC_RETRY_SECONDS
        self.assertEqual(seen[:3], [base * 2, base * 4, base * 8], f"no doubling: {seen}")
        self.assertTrue(all(w <= bmc_module.BMC_RETRY_MAX_SECONDS for w in seen),
                        f"window grew past the cap: {seen}")

    async def test_no_bmc_target_means_no_probe_and_no_penalty(self):
        with mock.patch.object(bmc_module, "_ipmitool", return_value=([], {}, [], False)), \
             mock.patch.object(bmc_module, "_redfish", return_value=([], {}, [], False)):
            result = await bmc_module.collect_bmc({**DEAD_NODE, "bmc_host": "", "redfish_url": ""})
        self.assertEqual(result.status, UNAVAILABLE)
        self.assertIn("not configured", result.message)
        self.assertEqual(bmc_module._backoff, {})

    async def _collect(self):
        ipmi, rf = self._patch()
        with ipmi, rf:
            return await bmc_module.collect_bmc(DEAD_NODE)


class Probe(unittest.IsolatedAsyncioTestCase):
    async def test_probe_returns_false_for_an_unroutable_host_quickly(self):
        started = time.time()
        self.assertFalse(await bmc_module._tcp_probe("192.168.50.200", 443, 0.35))
        self.assertLess(time.time() - started, 1.0, "probe must respect its own timeout")

    async def test_probe_returns_true_for_a_listening_port(self):
        import asyncio
        server = await asyncio.start_server(lambda r, w: None, "127.0.0.1", 0)
        port = server.sockets[0].getsockname()[1]
        try:
            self.assertTrue(await bmc_module._tcp_probe("127.0.0.1", port, 1.0))
        finally:
            server.close()
            await server.wait_closed()


if __name__ == "__main__":
    unittest.main()
