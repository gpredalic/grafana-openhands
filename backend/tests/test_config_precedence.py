"""Config files are defaults, never overrides.

`stack.env` follows this rule, and so must `agent.env` / `env`: a hard
`set -a; . file` makes a stale recorded value win over an explicitly passed
WP_NODE_TOKEN=..., and every agent push then 403s with "invalid node token" while
both processes look perfectly healthy.
"""
from __future__ import annotations

import os
import subprocess
import tempfile
import time
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
STACK = REPO / "deploy" / "stack-user.sh"


def read_proc_environ(pid: int) -> dict[str, str]:
    raw = Path(f"/proc/{pid}/environ").read_bytes()
    out = {}
    for item in raw.split(b"\0"):
        if not item:
            continue
        key, _, value = item.decode(errors="replace").partition("=")
        out[key] = value
    return out


class AgentEnvPrecedence(unittest.TestCase):
    def setUp(self):
        self.home = tempfile.mkdtemp(prefix="wp-home-")
        conf = Path(self.home) / ".config" / "workstation-pulse"
        conf.mkdir(parents=True)
        (conf / "stack.env").write_text(
            f"WP_REPO={REPO}\nWP_NODE_ID=probe-node\n", encoding="utf-8"
        )
        (conf / "agent.env").write_text("WP_NODE_TOKEN=stale-from-file\n", encoding="utf-8")

    def tearDown(self):
        subprocess.run(
            ["bash", str(STACK), "stop", "agent"], env={**os.environ, "HOME": self.home},
            check=False, capture_output=True,
        )
        subprocess.run(["rm", "-rf", self.home], check=False)

    def _spawn(self, extra_env: dict[str, str]) -> dict[str, str]:
        env = {**os.environ, "HOME": self.home, **extra_env}
        # WP_SERVER is required; no listener needed since we kill it right after.
        env.setdefault("WP_SERVER", "http://127.0.0.1:1")
        subprocess.run(["bash", str(STACK), "start", "agent"], env=env,
                       check=True, capture_output=True, text=True)
        pid_file = Path(self.home) / ".local" / "state" / "workstation-pulse" / "agent.pid"
        deadline = time.time() + 10
        while not pid_file.exists() and time.time() < deadline:
            time.sleep(0.2)
        self.assertTrue(pid_file.exists(), "stack-user.sh never wrote agent.pid")
        return read_proc_environ(int(pid_file.read_text().strip()))

    def test_explicit_token_wins_over_agent_env(self):
        environ = self._spawn({"WP_NODE_TOKEN": "explicitly-passed"})
        self.assertEqual(environ.get("WP_NODE_TOKEN"), "explicitly-passed",
                         "agent.env overrode an explicitly passed WP_NODE_TOKEN")

    def test_agent_env_still_applies_when_unset(self):
        environ = self._spawn({})
        self.assertEqual(environ.get("WP_NODE_TOKEN"), "stale-from-file",
                         "agent.env stopped being applied at all")


if __name__ == "__main__":
    unittest.main(verbosity=2)
