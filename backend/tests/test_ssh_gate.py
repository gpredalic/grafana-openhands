"""ssh-mode nodes must never present the collector's own hardware as remote.

`collect_system`/`collect_thermals` read psutil, /proc and hwmon directly, and
`collect_gpus` falls back to /proc/driver/nvidia; only some of their command
lines go through the ssh transport. Before the gate, an ssh node pointing at a
dead host returned status "ok" with transport "ssh:root@192.168.50.202" and the
hostname of the *collector* — the dashboard rendered this container's 48 cores
and 4 GPUs as the unreachable host's.

The gate preflights the ssh path with one TCP probe plus one `uname -n` round
trip, both bounded, and backs off with a doubling window.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import asyncio
import time
import unittest
from unittest import mock

from app import config
from app import main as app_main

NODE = {"id": "ssh-dead", "name": "ssh-dead", "host": "192.168.50.202",
        "mode": "ssh", "ssh_user": "root", "ssh_port": 22, "enabled": 1,
        "is_default": 0}
KEY = f"{NODE['host']}:{NODE['ssh_port']}"
SECTIONS = ("system", "thermals", "gpus", "bmc", "incus", "services")


class SshGate(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        app_main._ssh_backoff.clear()
        self.addCleanup(app_main._ssh_backoff.clear)
        self.addCleanup(lambda: app_main.store.forget(NODE["id"]))

    async def _gate(self, *, tcp_ok: bool, uname_rc: int = 0, uname_err: str = ""):
        with mock.patch.object(app_main, "_tcp_open", return_value=tcp_ok), \
             mock.patch("app.collectors.transport.exec_on",
                        return_value=(uname_rc, "host", uname_err)) as m_exec:
            result = await app_main._ssh_gate(dict(NODE), time.time())
        return result, m_exec

    async def test_dead_host_reports_unavailable_and_dials_nothing_else(self):
        result, m_exec = await self._gate(tcp_ok=False)
        self.assertIsNotNone(result, "an unreachable ssh host must be gated")
        self.assertEqual(m_exec.call_count, 0, "no collector commands after a failed probe")
        for name in SECTIONS:
            self.assertEqual(result["sections"][name]["status"], "unavailable")
            self.assertEqual(result["sections"][name]["data"], {},
                             "must not carry local hardware numbers")
        self.assertNotIn("hostname", str(result["sections"]["system"]))

    async def test_open_port_with_broken_auth_is_also_gated(self):
        """A reachable TCP port with failing auth still yields local-only data."""
        result, m_exec = await self._gate(tcp_ok=True, uname_rc=255,
                                          uname_err="Permission denied (publickey)")
        self.assertIsNotNone(result, "auth failure must gate the node too")
        self.assertIn("publickey", result["sections"]["system"]["message"])

    async def test_working_ssh_node_collects_normally(self):
        result, m_exec = await self._gate(tcp_ok=True, uname_rc=0)
        self.assertIsNone(result, "a healthy ssh endpoint must not be gated")
        self.assertEqual(m_exec.call_count, 1)
        self.assertEqual(m_exec.call_args[0][1], ["uname", "-n"])

    async def test_backoff_window_costs_no_probes_and_doubles_across_attempts(self):
        cap = config.SSH_RETRY_MAX_SECONDS
        windows = []
        for _ in range(6):
            await self._gate(tcp_ok=False)
            resume_at, err, window = app_main._ssh_backoff[KEY]
            windows.append(window)
            # inside the window: no probe at all
            with mock.patch.object(app_main, "_tcp_open") as m_tcp:
                inside = await app_main._ssh_gate(dict(NODE), time.time())
            self.assertEqual(m_tcp.call_count, 0, "probed inside the penalty window")
            self.assertIsNotNone(inside)
            self.assertIn("(paused)", inside["sections"]["system"]["attempted"][0])
            self.assertIn("next attempt in ~", inside["sections"]["system"]["message"])
            app_main._ssh_backoff[KEY] = (time.time() - 0.01, err, window)
        self.assertEqual(windows,
                         [min(config.SSH_RETRY_SECONDS * 2 ** i, cap) for i in range(6)],
                         f"ssh back-off did not decay: {windows}")

    async def test_recovery_clears_the_window(self):
        await self._gate(tcp_ok=False)
        self.assertIn(KEY, app_main._ssh_backoff)
        app_main._ssh_backoff[KEY] = (time.time() - 0.01, "tcp down",
                                      config.SSH_RETRY_SECONDS)
        result, _ = await self._gate(tcp_ok=True, uname_rc=0)
        self.assertIsNone(result)
        self.assertNotIn(KEY, app_main._ssh_backoff)

    async def test_in_window_cost_is_bounded(self):
        await self._gate(tcp_ok=False)
        t0 = time.time()
        with mock.patch.object(app_main, "_tcp_open", side_effect=AssertionError("should not probe")):
            await app_main._ssh_gate(dict(NODE), t0)
        self.assertLess(time.time() - t0, 0.05)

    async def test_snapshot_path_gates_before_the_lock(self):
        """_node_snapshot must not fall through to collect_node for a dead host."""
        with mock.patch.object(app_main, "_tcp_open", return_value=False), \
             mock.patch.object(app_main, "collect_node") as m_collect:
            snap = await app_main._node_snapshot(dict(NODE), time.time())
        self.assertEqual(m_collect.call_count, 0, "collect_node ran for an unreachable ssh host")
        self.assertIsNotNone(snap)
        self.assertEqual(snap["sections"]["system"]["status"], "unavailable")


if __name__ == "__main__":
    unittest.main(verbosity=2)
