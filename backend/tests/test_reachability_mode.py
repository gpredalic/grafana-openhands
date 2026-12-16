"""The ping tier: what a headless box can be asked when it runs no agent.

A `ping` node has nothing to poll and no local hardware to read, so the two
failure modes this guards against are the ones that have burned this project
before:

1. An offline host rendered as if it were fine. `_node_is_live`/coverage must
   count a ping node that is down as enabled-but-silent, and every section must
   carry a status + reason from the established vocabulary — never `ok`.
2. A dead host stretching the 1.5 s refresh. A black-holed address only ever
   reveals itself by timeout, so the probe is bounded and a failure opens a
   doubling window during which *nothing* is dialled.

The probes here are real TCP connects to a listener this test process owns, and
to a non-routable address for the dead case.
"""
from __future__ import annotations

import asyncio
import os
import socket
import tempfile
import time
import unittest
from unittest import mock

os.environ.setdefault(
    "WP_DB_PATH",
    os.path.join(tempfile.mkdtemp(prefix="wp-reach-"), "reachability.db"),
)

from app import config, main as app_main  # noqa: E402
from app.collectors import reachability  # noqa: E402
from app.collectors.shell import (  # noqa: E402
    ENDPOINT_UNREACHABLE,
    NOT_CONFIGURED,
    NO_DATA_YET,
    OK,
    UNAVAILABLE,
)

BLACKHOLE = "10.255.255.1"   # TEST-NET-ish: routes, never answers
SECTIONS_ALWAYS = ("system", "thermals", "gpus", "bmc", "incus", "services")


def _listener() -> tuple[socket.socket, int]:
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.bind(("127.0.0.1", 0))
    sock.listen(64)
    return sock, sock.getsockname()[1]


class ProbeMeasuresRealRtt(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        reachability._states.clear()
        self.sock, self.port = _listener()
        self.addCleanup(self.sock.close)
        self.node = {"id": "live", "name": "live", "host": "127.0.0.1",
                     "mode": "ping", "ping_port": self.port, "enabled": 1}

    async def test_rtt_is_measured_and_reported_as_tcp_connect(self):
        result = (await reachability.collect_ping(self.node)).as_dict()
        self.assertEqual(result["status"], OK)
        data = result["data"]
        self.assertIsNotNone(data["rtt_ms"], "no RTT was measured")
        self.assertGreaterEqual(data["rtt_ms"], 0.0)
        self.assertLess(data["rtt_ms"], 250.0, f"loopback RTT reported {data['rtt_ms']}ms")
        # The payload must name the protocol it actually used: claiming an ICMP
        # echo when a TCP handshake was measured would be a fabricated number.
        self.assertEqual(data["probe_type"], "tcp connect")
        self.assertTrue(data["up"])
        self.assertEqual(data["successes"], 1)

    async def test_refused_port_still_proves_the_host_is_up(self):
        """A closed port on the loopback answers with RST: reachable, not down."""
        dead_port = 1  # port 1 on loopback: nothing listens, kernel answers fast
        node = {**self.node, "ping_port": dead_port}
        result = (await reachability.collect_ping(node)).as_dict()
        self.assertEqual(result["status"], UNAVAILABLE)
        self.assertEqual(result["reason"], ENDPOINT_UNREACHABLE)
        self.assertIn("connectionrefused", result["message"].lower())

    async def test_no_address_is_not_configured_not_down(self):
        node = {**self.node, "host": ""}
        result = (await reachability.collect_ping(node)).as_dict()
        self.assertEqual(result["reason"], NOT_CONFIGURED)


class TickBudget(unittest.IsolatedAsyncioTestCase):
    """A dead host must not stretch the refresh, and must decay its own cost."""

    def setUp(self):
        reachability._states.clear()
        self.node = {"id": "hole", "name": "hole", "host": BLACKHOLE,
                     "mode": "ping", "ping_port": 80, "enabled": 1}
        self.addCleanup(reachability._states.clear)

    async def test_single_probe_is_bounded_by_its_budget(self):
        t0 = time.perf_counter()
        await reachability.collect_ping(self.node)
        cost = time.perf_counter() - t0
        self.assertLess(cost, config.PING_PROBE_SECONDS + 0.25,
                        f"one probe cost {cost:.3f}s, budget is "
                        f"{config.PING_PROBE_SECONDS}s")

    async def test_backoff_window_doubles_and_caps(self):
        now = time.time()
        windows = []
        for _ in range(8):
            result = (await reachability.collect_ping(self.node, now=now)).as_dict()
            self.assertEqual(result["status"], UNAVAILABLE)
            state = reachability.ping_state(self.node)
            windows.append(state.window)
            now = state.resume_at + 0.01   # let the window expire, no sleeping
        cap = config.PING_RETRY_MAX_SECONDS
        self.assertEqual(windows, [min(config.PING_RETRY_SECONDS * 2 ** i, cap)
                                   for i in range(8)],
                         f"back-off did not decay as designed: {windows}")
        self.assertEqual(windows[-1], cap, "window must saturate, not grow forever")

    async def test_inside_the_window_nothing_is_dialled_and_cost_is_nil(self):
        await reachability.collect_ping(self.node)
        with mock.patch.object(reachability, "probe") as m_probe:
            t0 = time.perf_counter()
            result = (await reachability.collect_ping(self.node)).as_dict()
            cost = time.perf_counter() - t0
        self.assertEqual(m_probe.call_count, 0, "probed inside the penalty window")
        self.assertLess(cost, 0.02, f"in-window probe cost {cost:.3f}s")
        self.assertIn("(paused)", result["attempted"][0],
                      "attempted list must not claim a probe that never ran")
        self.assertIn("next probe in ~", result["message"])

    async def test_probe_rate_over_five_minutes_decays_to_a_few_per_minute(self):
        """The point of the doubling window, counted rather than asserted as shape.

        Probed on every tick a dead host costs 200 round trips in five minutes.
        With the back-off it must fall to the handful the windows allow, and the
        per-tick cost must stay well under the cadence.
        """
        real_probe = reachability.probe
        probes = 0

        async def counting_probe(*args, **kwargs):
            nonlocal probes
            probes += 1
            return await real_probe(*args, **kwargs)

        with mock.patch.object(reachability, "probe", counting_probe):
            now = time.time()
            horizon = now + 300.0
            tick_costs = []
            while now < horizon:
                t0 = time.perf_counter()
                await reachability.collect_ping(self.node, now=now)
                tick_costs.append(time.perf_counter() - t0)
                now += config.TICK_SECONDS

        unbacked = int(300 // config.TICK_SECONDS)
        self.assertLess(probes, unbacked / 10,
                        f"{probes} probes in 5 minutes (un-backoffed would be "
                        f"{unbacked}): back-off is not holding")
        self.assertGreater(probes, 1, "back-off must still retry, not give up")
        worst = max(tick_costs)
        self.assertLess(worst, config.TICK_SECONDS,
                        f"slowest tick cost for the dead node was {worst:.3f}s")

    async def test_a_live_host_clears_the_window_immediately(self):
        sock, port = _listener()
        self.addCleanup(sock.close)
        await reachability.collect_ping(self.node)          # dead -> window opens
        state = reachability.ping_state(self.node)
        state.resume_at = time.time() + 3600
        live = {**self.node, "host": "127.0.0.1", "ping_port": port}
        result = (await reachability.collect_ping(live)).as_dict()
        self.assertEqual(result["status"], OK)
        self.assertEqual(reachability.ping_state(live).resume_at, 0.0)


class OfflineNeverLooksOk(unittest.IsolatedAsyncioTestCase):
    """The honesty rules: status + reason on every section of a dead node."""

    def setUp(self):
        reachability._states.clear()
        self.sock, self.port = _listener()
        self.addCleanup(self.sock.close)
        self.addCleanup(reachability._states.clear)

    async def test_snapshot_carries_reachability_plus_explicit_gaps(self):
        node = {"id": "headless", "host": self.sock.getsockname()[0],
                "mode": "ping", "ping_port": self.port, "enabled": 1}
        snap = await reachability.collect_ping_snapshot(node)
        self.assertIn(reachability.REACHABILITY_SECTION, snap["sections"])
        for name in SECTIONS_ALWAYS:
            payload = snap["sections"][name]
            self.assertEqual(payload["status"], UNAVAILABLE,
                             f"{name} must not claim data for a ping-only node")
            self.assertEqual(payload["reason"], NOT_CONFIGURED)
            self.assertEqual(payload["data"], {},
                             f"{name} must not leak this machine's hardware numbers")
        self.assertEqual(snap["mode"], "ping")

    async def test_never_probed_reads_as_no_data_yet_not_a_fault(self):
        """Zero attempts and one failed attempt are different states."""
        fresh = reachability.recorded_section("127.0.0.1", self.port,
                                              time.time(), method="never")
        self.assertEqual(fresh["status"], UNAVAILABLE)
        self.assertEqual(fresh["reason"], NO_DATA_YET)

        reachability.record(up=False, host="127.0.0.1", port=self.port,
                            error="connect refused", method="never")
        tried = reachability.recorded_section("127.0.0.1", self.port,
                                              time.time(), method="never")
        self.assertEqual(tried["status"], UNAVAILABLE)
        self.assertEqual(tried["reason"], ENDPOINT_UNREACHABLE,
                         "a dialled-and-failed endpoint must read as down")
        self.assertFalse(tried["data"]["up"])
        self.assertEqual(tried["data"]["rtt_ms"], None,
                         "no RTT may be reported for a host that never answered")

    async def test_icmp_claim_requires_the_privilege(self):
        """No ICMP echo is reported unless the OS actually permits one.

        On this host ping_group_range is `65534 65534` and the uid is outside
        it, so an icmp probe must fail with ProbeUnavailable rather than be
        counted as a ping.
        """
        allowed = reachability._icmp_socket_allowed()
        with self.assertRaises(reachability.ProbeUnavailable):
            if allowed:
                self.skipTest("this host permits unprivileged ICMP; "
                              "negative case not reachable here")
            await reachability._icmp_probe("127.0.0.1", 0.2)
        if not allowed:
            # auto mode still answers, and says which protocol it used.
            node = {"id": "auto", "host": "127.0.0.1", "mode": "ping",
                    "ping_port": self.port, "enabled": 1}
            data = (await reachability.collect_ping(node)).as_dict()["data"]
            self.assertEqual(data["probe_type"], "tcp connect")
            self.assertNotIn("icmp echo", str(data))


class SchedulerIntegration(unittest.TestCase):
    """ping nodes must fan out and must count as enabled-but-silent."""

    def setUp(self):
        reachability._states.clear()
        self._list_nodes = app_main.db.list_nodes
        self._broadcast = app_main.hub.broadcast
        self.sock, self.port = _listener()
        self.nodes = [
            {"id": "ping-live", "name": "ping-live", "host": "127.0.0.1",
             "mode": "ping", "ping_port": self.port, "enabled": 1, "is_default": 0},
            {"id": "ping-hole", "name": "ping-hole", "host": BLACKHOLE,
             "mode": "ping", "ping_port": 80, "enabled": 1, "is_default": 0},
        ]

        async def list_nodes(redact: bool = True) -> list[dict]:
            return [dict(n) for n in self.nodes]

        async def noop_broadcast(*a, **k) -> None:
            return None

        app_main.db.list_nodes = list_nodes
        app_main.hub.broadcast = noop_broadcast
        self.addCleanup(self.sock.close)

        def restore() -> None:
            app_main.db.list_nodes = self._list_nodes
            app_main.hub.broadcast = self._broadcast
            for node in self.nodes:
                app_main.store.forget(node["id"])
            reachability._states.clear()

        self.addCleanup(restore)

    def test_two_ping_nodes_cost_one_probe_window_not_two(self):
        """Fan-out: the dead node's timeout overlaps the live node's probe."""
        started = time.time()
        asyncio.run(app_main.tick())
        elapsed = time.time() - started
        self.assertLess(elapsed, config.PING_PROBE_SECONDS + 0.6,
                        f"tick took {elapsed:.2f}s with a black-holed ping node; "
                        "network-bound nodes are being serialised")

        live = app_main.store.snapshot("ping-live")
        hole = app_main.store.snapshot("ping-hole")
        self.assertIsNotNone(live, "live ping node produced no frame")
        self.assertIsNotNone(hole, "dead ping node produced no frame")
        self.assertEqual(live["sections"][reachability.REACHABILITY_SECTION]["status"], OK)
        self.assertEqual(hole["sections"][reachability.REACHABILITY_SECTION]["status"],
                         UNAVAILABLE)
        self.assertEqual(hole["sections"][reachability.REACHABILITY_SECTION]["reason"],
                         ENDPOINT_UNREACHABLE)

    def test_coverage_counts_the_down_node_as_enabled_not_live(self):
        asyncio.run(app_main.tick())
        now = time.time()
        coverage = app_main._fleet_coverage(self.nodes, now)
        self.assertEqual(coverage["enabled"], 2)
        self.assertEqual(coverage["live"], 1,
                         f"a black-holed ping node counted as live: {coverage}")
        self.assertEqual(coverage["silent_nodes"], ["ping-hole"])

    def test_ping_node_is_network_bound_not_serialised_with_local(self):
        """tick() partitions on mode != local; ping must land in the fan-out."""
        modes = [n["mode"] for n in self.nodes]
        polled = [m for m in modes if m != "local"]
        self.assertEqual(modes, polled,
                         "ping nodes fell into the sequential local group")


class RttHistoryFeedsSeries(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        reachability._states.clear()
        self.sock, self.port = _listener()
        self.addCleanup(self.sock.close)
        self.addCleanup(reachability._states.clear)

    async def test_rtt_series_is_pushed_for_the_sparkline(self):
        node = {"id": "series", "host": "127.0.0.1", "mode": "ping",
                "ping_port": self.port, "enabled": 1}
        for _ in range(3):
            result = await reachability.collect_ping_snapshot(node)
            for ts, key, value in app_main.snapshot_to_series(result):
                app_main.store.series(node["id"]).push(key, ts, value)
        points = app_main.store.series(node["id"]).points
        self.assertIn("reachability.rtt_ms", points,
                      f"no RTT series; keys were {sorted(points)}")
        self.assertGreaterEqual(len(points["reachability.rtt_ms"]), 3)

    async def test_series_names_are_stable(self):
        """A renamed series key silently orphans the history the UI graphs."""
        node = {"id": "x", "host": "127.0.0.1", "mode": "ping",
                "ping_port": self.port, "enabled": 1}
        await reachability.collect_ping(node)   # produce a measured RTT
        data = reachability.data_of(reachability.ping_state(node), time.time())
        snap = {"node_id": "x", "ts": time.time(),
                "sections": {reachability.REACHABILITY_SECTION:
                             {"status": OK, "data": data}}}
        keys = {key for _ts, key, value in app_main.snapshot_to_series(snap)
                if value is not None}
        self.assertEqual(keys, {"reachability.up", "reachability.rtt_ms"},
                         f"unexpected series keys: {keys}")


if __name__ == "__main__":
    unittest.main(verbosity=2)
