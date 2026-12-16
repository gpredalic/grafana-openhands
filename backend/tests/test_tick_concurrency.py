"""Unreachable sub-nodes must not serialise the whole refresh.

Each agent_poll fetch has its own timeout, so when the fetches run one after
another every dead host adds its full timeout to *every* tick: two hanging hosts
turned the advertised 1.5s refresh into 9s, and the dashboard silently degraded.
tick() fans the agent_poll fetches out, so the cost is the slowest node, not the
sum.

`_poll_agent` is replaced rather than pointed at real hosts on purpose: black-hole
IPs time out at whatever the environment's TCP stack decides, so the assertion
being made (fetches overlap) needs a *known* per-fetch duration to be meaningful.
Everything else under test — tick(), the store, runtime status — is the real code.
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
    os.path.join(tempfile.mkdtemp(prefix="wp-tick-"), "tick-test.db"),
)

from app import main as app_main  # noqa: E402


NODES = [
    {"id": f"slow-{i}", "name": f"slow-{i}", "host": "10.255.255." + str(i),
     "mode": "agent_poll", "enabled": 1, "is_default": 0, "agent_token": "t",
     "agent_port": 8091}
    for i in range(1, 5)
]
POLL_DELAY = 1.0
NET_DELAY = 0.6


def _fake_poll(node: dict) -> dict:
    async def run() -> dict:
        await asyncio.sleep(POLL_DELAY)
        return {"node_id": node["id"], "ts": time.time(), "duration_ms": POLL_DELAY * 1000,
                "sections": {"system": {"status": "unavailable", "source": "probe",
                                        "message": "simulated timeout", "data": {}}}}
    return run()


class TickConcurrency(unittest.TestCase):
    def setUp(self):
        self._list_nodes = app_main.db.list_nodes
        self._poll_agent = app_main._poll_agent
        self._broadcast = app_main.hub.broadcast

        async def list_nodes(redact: bool = True) -> list[dict]:
            return [dict(n) for n in NODES]

        async def noop_broadcast(*args, **kwargs) -> None:
            return None

        app_main.db.list_nodes = list_nodes
        app_main._poll_agent = _fake_poll
        app_main.hub.broadcast = noop_broadcast

    def tearDown(self):
        app_main.db.list_nodes = self._list_nodes
        app_main._poll_agent = self._poll_agent
        app_main.hub.broadcast = self._broadcast
        for node in NODES:
            app_main.store.forget(node["id"])

    def test_agent_poll_fetches_run_concurrently(self):
        started = time.time()
        asyncio.run(app_main.tick())
        elapsed = time.time() - started
        sequential = POLL_DELAY * len(NODES)
        self.assertLess(elapsed, sequential * 0.6,
                        f"tick took {elapsed:.2f}s for {len(NODES)} nodes; "
                        f"agent_poll fetches are not running concurrently "
                        f"(sequential would be ~{sequential:.1f}s)")
        for node in NODES:
            snap = app_main.store.all_snapshots().get(node["id"])
            self.assertIsNotNone(snap, f"{node['id']} never got a snapshot")
            self.assertEqual(snap["sections"]["system"]["status"], "unavailable")

    def test_slow_node_does_not_starve_the_others(self):
        # Every poll node still lands a snapshot even though one would be slow.
        asyncio.run(app_main.tick())
        snapshots = app_main.store.all_snapshots()
        self.assertEqual({n["id"] for n in NODES}, set(snapshots))


if __name__ == "__main__":
    unittest.main(verbosity=2)


# ---------------------------------------------------------------------------
# ssh/agent_push nodes are network-bound too and must fan out with agent_poll.
# Observed with 8 fault nodes attached: two black-hole agents (2.55s) ran
# concurrently, but the ssh-gated node (0.50s), a local BMC node (0.74s) and the
# default local node (0.57s) ran *after* them in sequence, producing a 5.0s tick
# with tick_duration 4.43s. Only in-process `local` collection should serialise.
# ---------------------------------------------------------------------------
class ModePartition(unittest.TestCase):
    def setUp(self):
        self._list_nodes = app_main.db.list_nodes
        self._snapshot = app_main._node_snapshot
        self._broadcast = app_main.hub.broadcast
        self.modes = ["ssh", "agent_push", "agent_poll", "local", "local"]

        async def list_nodes(redact: bool = True) -> list[dict]:
            return [{"id": f"m-{i}", "name": f"m-{i}", "host": "192.168.50.20{i}",
                     "mode": m, "enabled": 1, "is_default": 0, "agent_token": "t",
                     "agent_port": 8091, "ssh_port": 22}
                    for i, m in enumerate(self.modes)]

        async def noop_broadcast(*a, **k) -> None:
            return None

        async def slow_snapshot(node, now):
            await asyncio.sleep(NET_DELAY)
            return None  # None = "skipped", keeps the store untouched

        app_main.db.list_nodes = list_nodes
        app_main.hub.broadcast = noop_broadcast
        app_main._node_snapshot = slow_snapshot

    def tearDown(self):
        app_main.db.list_nodes = self._list_nodes
        app_main._node_snapshot = self._snapshot
        app_main.hub.broadcast = self._broadcast

    def test_network_bound_modes_run_concurrently(self):
        started = time.time()
        asyncio.run(app_main.tick())
        elapsed = time.time() - started
        # 3 network-bound nodes fan out (1 x delay), 2 local nodes serialise
        # (2 x delay), and those two groups overlap: total = max, not sum.
        expected = 2 * NET_DELAY
        sequential = len(self.modes) * NET_DELAY
        self.assertLess(elapsed, expected + 0.4 * NET_DELAY,
                        f"tick took {elapsed:.2f}s; expected ~{expected:.1f}s "
                        f"(fully sequential would be ~{sequential:.1f}s)")
        self.assertGreater(elapsed, expected - 0.4 * NET_DELAY,
                           f"tick took {elapsed:.2f}s; local nodes should serialise "
                           f"among themselves, not fan out")

