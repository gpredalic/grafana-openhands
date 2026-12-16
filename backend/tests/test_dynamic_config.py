"""Deployment values are env-driven, not baked into the source.

The project rule (app/config.py): every deployment value comes from a WP_* env
var, never a hardcoded literal. Two places used to ship a real LAN address in
the source and must now read env:

* backend/app/database.py — the DEFAULT_NODES seed rows used to carry the real
  hosts (127.0.0.1 / 192.168.50.121 / 192.168.50.41). They now carry only neutral
  placeholders and resolve each host from WP_NODE_*_HOST at seed time.
* backend/agent/host-agent.py — --server used to print a real IP in its docstring
  and argparse help. The runtime default already reads WP_SERVER; the help text
  must not name a real address either.

These tests assert the *behaviour* (the seed and the CLI default actually come
from env) and the *absence* (no real-IP literal remains in the source). They run
with a clean env so an inherited WP_* value cannot make them pass by accident.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import contextlib
import importlib.util
import io
import os
import pathlib
import sqlite3
import sys
import tempfile
import unittest

BACKEND = pathlib.Path(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if str(BACKEND) not in sys.path:
    sys.path.insert(0, str(BACKEND))

AGENT_PATH = BACKEND / "agent" / "host-agent.py"
DB_PATH = BACKEND / "app" / "database.py"

# A throwaway registry so init_db() never touches the real DB. Set before the
# import so app.config picks it up (config.py reads WP_DB_PATH at import time).
os.environ["WP_DB_PATH"] = tempfile.mkdtemp(prefix="wp-dyn-config-") + "/wp.db"

from app import database as db  # noqa: E402


def _load_agent():
    """Load host-agent.py as a module (stdlib only, no app imports)."""
    spec = importlib.util.spec_from_file_location("wp_agent_dyn", AGENT_PATH)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _node_hosts(db_path: str) -> dict[str, str]:
    """id -> host for every seeded node."""
    conn = sqlite3.connect(db_path)
    try:
        return {r[0]: r[1] for r in conn.execute("SELECT id, host FROM nodes")}
    finally:
        conn.close()


class SeedHostsComeFromEnv(unittest.TestCase):
    """The seed rows resolve each host from WP_NODE_*_HOST, not a literal."""

    NODE_HOST_ENV = ("WP_NODE_BLACKWORK_HOST", "WP_NODE_AI_DEV_HOST", "WP_NODE_VIBE_HOST")

    def setUp(self):
        # Clean env: an inherited WP_NODE_*_HOST must not make this pass by accident.
        self._saved = {k: os.environ.get(k) for k in self.NODE_HOST_ENV}
        for k in self.NODE_HOST_ENV:
            os.environ.pop(k, None)
        self.db_path = tempfile.mkdtemp(prefix="wp-seed-") + "/wp.db"
        db.DB_PATH = self.db_path

    def tearDown(self):
        for k, value in self._saved.items():
            if value is None:
                os.environ.pop(k, None)
            else:
                os.environ[k] = value
        db.DB_PATH = os.environ["WP_DB_PATH"]
        try:
            os.remove(self.db_path)
        except OSError:
            pass

    def _seed(self) -> dict[str, str]:
        db.init_db()
        return _node_hosts(self.db_path)

    def test_seed_uses_the_env_host_for_each_node(self):
        os.environ["WP_DEFAULT_NODE_ID"] = "test-node"
        os.environ["WP_NODE_LOCAL_HOST"] = "192.168.1.1"
        os.environ["WP_NODE_AI_DEV_HOST"] = "192.168.1.100"
        os.environ["WP_NODE_VIBE_HOST"] = "192.168.1.200"
        hosts = self._seed()
        self.assertEqual(hosts["test-node"], "192.168.1.1")
        self.assertEqual(hosts["ai-dev"], "192.168.1.100")
        self.assertEqual(hosts["vibe-workspace"], "192.168.1.200")

    def test_neutral_defaults_contain_no_real_lan_address(self):
        """With no WP_NODE_*_HOST set, the seed ships only neutral placeholders."""
        os.environ["WP_DEFAULT_NODE_ID"] = "test-node"
        hosts = self._seed()
        self.assertEqual(hosts["test-node"], "127.0.0.1",
                         "the local node must default to loopback, not a real host")
        self.assertEqual(hosts["ai-dev"], "",
                         "a remote node must default to empty until the operator sets it")
        self.assertEqual(hosts["vibe-workspace"], "")
        # The strongest assertion: no real LAN address anywhere in the seeded hosts.
        for host in hosts.values():
            self.assertNotIn("192.168.50", str(host),
                             f"seeded host {host!r} is a real LAN address")

    def test_seed_is_idempotent_and_env_resolved_at_seed_time(self):
        """A second init_db() on the same DB must not re-seed with stale values."""
        os.environ["WP_NODE_AI_DEV_HOST"] = "192.168.1.100"
        first = self._seed()
        os.environ["WP_NODE_AI_DEV_HOST"] = "192.168.1.999"
        second = self._seed()  # count != 0, so nothing is re-seeded
        self.assertEqual(second["ai-dev"], "192.168.1.100",
                         "init_db must not overwrite an existing registry")


class AgentServerDefaultIsEnvDriven(unittest.TestCase):
    """--server reads WP_SERVER; with it unset there is no hardcoded fallback."""

    @classmethod
    def setUpClass(cls):
        cls.agent = _load_agent()

    def _run_register(self, server_env: str | None) -> tuple[int, str, str]:
        """Run main() with --register --dry-run and capture stdout/stderr.

        --register --dry-run is read-only (it prints what would be installed and
        changes nothing), so it exercises the real argparse default for --server
        without starting a server or writing files.
        """
        old_argv = sys.argv
        old_server = os.environ.get("WP_SERVER")
        old_runtime = os.environ.get("XDG_RUNTIME_DIR")
        # Force the "no systemd user manager" tier so _systemd_user_available()
        # returns False without spawning systemctl.
        os.environ["XDG_RUNTIME_DIR"] = "/nonexistent/wp-runtime"
        if server_env is None:
            os.environ.pop("WP_SERVER", None)
        else:
            os.environ["WP_SERVER"] = server_env
        sys.argv = ["host-agent.py", "--register", "--node-id", "probe", "--dry-run"]
        out, err = io.StringIO(), io.StringIO()
        try:
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
                code = self.agent.main()
        finally:
            sys.argv = old_argv
            if old_server is None:
                os.environ.pop("WP_SERVER", None)
            else:
                os.environ["WP_SERVER"] = old_server
            if old_runtime is None:
                os.environ.pop("XDG_RUNTIME_DIR", None)
            else:
                os.environ["XDG_RUNTIME_DIR"] = old_runtime
        return code, out.getvalue(), err.getvalue()

    def test_server_default_reads_wp_server_env(self):
        code, out, _ = self._run_register("http://192.168.1.1:8090")
        self.assertEqual(code, 0, f"--register --dry-run failed: {out}{_}")
        self.assertIn("http://192.168.1.1:8090", out,
                      "the env WP_SERVER must reach the --server default")

    def test_no_hardcoded_server_when_env_is_unset(self):
        """With WP_SERVER unset, --register refuses instead of using a baked IP."""
        code, out, err = self._run_register(None)
        self.assertEqual(code, 2, "--register must refuse when no server is configured")
        self.assertIn("required", (out + err).lower(),
                      "the refusal must say --server is required, not guess one")
        # and it must not silently fall back to a real address
        self.assertNotIn("192.168.50", out + err)

    def test_cli_default_expression_reads_wp_server(self):
        """Static guard: the --server default is os.environ.get("WP_SERVER", ...)."""
        source = AGENT_PATH.read_text()
        self.assertIn('os.environ.get("WP_SERVER"', source,
                      "--server must read WP_SERVER from the environment")

    def test_help_and_docstring_name_no_real_address(self):
        """The --server help text and the module docstring must not ship a real IP."""
        source = AGENT_PATH.read_text()
        self.assertNotIn("192.168.50", source,
                         "host-agent.py still names a real LAN address")


class NoRealIpLiteralInSource(unittest.TestCase):
    """Regression guard: the deployment source carries no real LAN address."""

    def test_database_seed_has_no_real_ip(self):
        source = DB_PATH.read_text()
        self.assertNotIn("192.168.50", source,
                         "database.py still hardcodes a real LAN address")

    def test_host_agent_has_no_real_ip(self):
        source = AGENT_PATH.read_text()
        self.assertNotIn("192.168.50", source,
                         "host-agent.py still hardcodes a real LAN address")


if __name__ == "__main__":
    unittest.main(verbosity=2)
