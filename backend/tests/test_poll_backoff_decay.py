"""A poll host that accepts TCP but never answers must still decay to the cap.

The TCP probe at window expiry exists so a permanently dead host stops re-paying
a connect timeout on every tick. It cannot help a *black-hole* host: that one
completes the handshake, so the probe returns True, the full GET runs, and the
read timeout is paid in full. If that path resets the window to the base value,
the host costs ~2.9s of every 20s forever, and because those fetches run in
parallel with the rest of the tick the whole refresh inherits the stall.

Observed live with two such hosts attached: server p99 jumped to 4.10s and
tick_overruns climbed 3 -> 12 over 240s. The window must keep doubling across
full attempts until it reaches the cap.
"""
from __future__ import annotations

import asyncio
import os
import tempfile
import time
import unittest

os.environ.setdefault(
    "WP_DB_PATH",
    os.path.join(tempfile.mkdtemp(prefix="wp-polldecay-"), "poll-decay.db"),
)

from app import config, main as app_main  # noqa: E402

NODE = {"id": "blackhole", "name": "blackhole", "host": "127.0.0.1",
        "mode": "agent_poll", "enabled": 1, "is_default": 0,
        "agent_token": "tok", "agent_port": 8097}
KEY = f"{NODE['host']}:{NODE['agent_port']}"


class _RaiseTimeout:
    def __init__(self, *a, **k):
        pass

    async def __aenter__(self):
        raise app_main.httpx.ConnectTimeout("black-holed: no response")

    async def __aexit__(self, *a):
        return False


class PollBackoffDecay(unittest.TestCase):
    def setUp(self):
        app_main._poll_backoff.pop(KEY, None)
        self._client = app_main.httpx.AsyncClient
        self._tcp = app_main._tcp_open
        app_main.httpx.AsyncClient = _RaiseTimeout

        async def always_open(*a, **k):
            return True
        app_main._tcp_open = always_open

    def tearDown(self):
        app_main.httpx.AsyncClient = self._client
        app_main._tcp_open = self._tcp
        app_main._poll_backoff.pop(KEY, None)
        app_main.agenthub.drop(NODE["id"])

    def _window(self) -> float:
        return app_main._poll_backoff[KEY][2]

    def test_full_attempts_keep_doubling_to_the_cap(self):
        base = config.AGENT_RETRY_SECONDS
        cap = config.AGENT_RETRY_MAX_SECONDS
        windows = []
        for _ in range(6):
            asyncio.run(app_main._poll_agent(dict(NODE)))
            windows.append(self._window())
            # expire the window so the next call takes the full-attempt path
            resume_at, err, win = app_main._poll_backoff[KEY]
            app_main._poll_backoff[KEY] = (time.time() - 0.01, err, win)
        self.assertEqual(windows[0], base)
        self.assertEqual(windows, [min(base * 2 ** i, cap) for i in range(6)],
                         f"windows did not decay: {windows}")
        self.assertEqual(windows[-1], cap, "window must saturate at the cap")

    def test_in_window_cost_is_near_zero(self):
        asyncio.run(app_main._poll_agent(dict(NODE)))
        first = self._window()
        t0 = time.time()
        asyncio.run(app_main._poll_agent(dict(NODE)))
        cost = time.time() - t0
        self.assertEqual(self._window(), first, "window must not grow while paused")
        self.assertLess(cost, 0.05, f"in-window poll cost {cost:.3f}s")

    def test_recovery_clears_the_window(self):
        asyncio.run(app_main._poll_agent(dict(NODE)))
        self.assertIn(KEY, app_main._poll_backoff)
        resume_at, err, win = app_main._poll_backoff[KEY]
        app_main._poll_backoff[KEY] = (time.time() - 0.01, err, win)

        payload = {"agent": {"name": "host-agent"}, "sections": {}}

        class _OK:
            def __init__(self, *a, **k):
                pass

            async def __aenter__(self):
                return self

            async def __aexit__(self, *a):
                return False

            async def get(self, *a, **k):
                class R:
                    def raise_for_status(self): return None
                    def json(self): return payload
                return R()

        app_main.httpx.AsyncClient = _OK
        asyncio.run(app_main._poll_agent(dict(NODE)))
        self.assertNotIn(KEY, app_main._poll_backoff, "recovery must clear back-off")


if __name__ == "__main__":
    unittest.main(verbosity=2)
