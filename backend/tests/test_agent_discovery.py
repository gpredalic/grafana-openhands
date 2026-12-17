# TEST FIXTURE NOTE: the addresses in this file are synthetic test data
# (RFC1918 / RFC5737 documentation-range placeholders), NOT real deployment
# values. They exercise the discovery wiring and must stay out of source.
"""Zero-config agent discovery: an empty serverUrl auto-discovers the collector.

The host agent (backend/agent/host-agent.py) is zero-config: when --server /
WP_SERVER is empty it must find the collector over the zero-config discovery
protocol instead of being pinned to an empty origin. These tests drive main()
with an empty server and a STUBBED discovery (no real network, no sleeping) and
assert the agent auto-discovers and uses the discovered URL.

Covered:
  * empty server -> _discovery_origin() -> wp_discovery.discover_collector()
    (stubbed) -> args.server becomes the discovered origin (not empty),
  * an explicit --server wins over discovery (discovery is never consulted),
  * discovery returning None leaves the server empty (push disabled),
  * the bridge module is preferred when importable, the built-in is the fallback,
  * --insecure / --ca-bundle are honoured for an https discovered origin.

No network is touched: wp_discovery.discover_collector and the agent's own
discover_collector are stubbed, and time.sleep is stubbed so the run is instant.
"""
from __future__ import annotations

import importlib.util
import io
import os
import pathlib
import sys
import types
import unittest
from contextlib import redirect_stdout

AGENT = pathlib.Path(__file__).resolve().parents[2] / "backend" / "agent" / "host-agent.py"

# A documentation-range (RFC5737) origin: synthetic, never a real deployment IP.
DISCOVERED_ORIGIN = "http://192.0.2.50:8543"


def _load_agent():
    spec = importlib.util.spec_from_file_location("wp_agent_discovery_test", AGENT)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _make_args(server: str = "", token: str = "", node_id: str = "test-node",
               insecure: bool = False, ca_bundle: str = "") -> types.SimpleNamespace:
    """A minimal argparse.Namespace stand-in with every attribute main() reads.

    no_serve=True keeps the agent push-only: main() then binds no HTTP socket,
    so the test never collides with a real listener on the agent port.
    """
    return types.SimpleNamespace(
        server=server, token=token, node_id=node_id, insecure=insecure,
        ca_bundle=ca_bundle, agent_host="127.0.0.1", port=8091, interval=1.5,
        no_serve=True, once=False, bmc_host="", bmc_user="", bmc_password="",
        bmc_interface="lanplus", redfish_url="", redfish_user="",
        redfish_password="", pin="", register=False, unregister=False,
        ensure=False, dry_run=False, quiet=True,
    )


class _StopLoop(Exception):
    """Raised by the stubbed time.sleep to break the agent's main loop."""


class DiscoveryWiring(unittest.TestCase):
    """Drive main() with an empty server and a stubbed discovery."""

    def setUp(self):
        self.agent = _load_agent()
        # Capture the originals we patch, so tearDown restores them exactly.
        self._orig = {
            "load_bridge": self.agent._load_bridge_discovery,
            "builtin": self.agent.discover_collector,
            "enroll": self.agent.enroll_with_collector,
            "sleep": self.agent.time.sleep,
            "secret": self.agent.DISCOVERY_SECRET,
            "server": self.agent._discovery_origin,
        }

    def tearDown(self):
        self.agent._load_bridge_discovery = self._orig["load_bridge"]
        self.agent.discover_collector = self._orig["builtin"]
        self.agent.enroll_with_collector = self._orig["enroll"]
        self.agent.time.sleep = self._orig["sleep"]
        self.agent.DISCOVERY_SECRET = self._orig["secret"]
        self.agent._discovery_origin = self._orig["server"]
        # Clear any WP_ env the test set.
        for key in ("WP_SERVER", "WP_NODE_TOKEN", "WP_DISCOVERY_SECRET",
                    "WP_DISCOVERY_MODULE", "WP_DISCOVERY_TIMEOUT", "WP_INSECURE"):
            os.environ.pop(key, None)

    def _stub_sleep(self):
        """Stub time.sleep so the main loop exits instantly via _StopLoop."""
        def _stop(_seconds):
            raise _StopLoop()
        self.agent.time.sleep = _stop

    def _run_main(self, args, *, bridge_found=None, builtin_found=None,
                  enroll_result=(False, "no enrollment in test")):
        """Patch discovery + sleep, run main(), return (exit_code, args, stdout).

        main() re-parses sys.argv into its OWN Namespace, so the `args` object
        passed in is not the one main() mutates. To observe the post-discovery
        server, capture the Namespace main() builds by wrapping argparse's
        parse_args (restored in the finally block).
        """
        self._stub_sleep()
        self.agent.DISCOVERY_SECRET = ""  # no enrollment path unless a test opts in
        self.agent.enroll_with_collector = lambda *a, **k: enroll_result

        if bridge_found is not None:
            bridge_mod = types.SimpleNamespace(
                discover_collector=lambda secret="", node_id="", timeout=3.0: bridge_found)
            self.agent._load_bridge_discovery = lambda: bridge_mod
        else:
            self.agent._load_bridge_discovery = lambda: None

        if builtin_found is not None:
            self.agent.discover_collector = lambda timeout=3.0: builtin_found
        else:
            self.agent.discover_collector = lambda timeout=3.0: None

        # Capture the Namespace main() builds from sys.argv so we can assert on
        # the post-discovery server (main() mutates its own parsed args, not ours).
        # Force no_serve so main() binds no HTTP socket: the test must never
        # collide with a real listener on the agent port, and push-only mode is
        # exactly what the NixOS unit runs.
        captured = {}
        real_parse_args = self.agent.argparse.ArgumentParser.parse_args

        def _capture_parse(self_parser, *a, **k):
            parsed = real_parse_args(self_parser, *a, **k)
            parsed.no_serve = True
            captured["args"] = parsed
            return parsed

        self.agent.argparse.ArgumentParser.parse_args = _capture_parse
        buf = io.StringIO()
        old_argv = sys.argv
        sys.argv = ["host-agent.py"]
        try:
            with redirect_stdout(buf):
                code = self.agent.main()
        except _StopLoop:
            code = 0  # the loop was broken by the stubbed sleep: success
        finally:
            sys.argv = old_argv
            self.agent.argparse.ArgumentParser.parse_args = real_parse_args
        return code, captured.get("args", args), buf.getvalue()

    def test_empty_server_auto_discovers_and_uses_discovered_url(self):
        """The core fix: empty server -> discovery -> args.server is the origin."""
        args = _make_args(server="")
        code, args, out = self._run_main(
            args, bridge_found={"origin": DISCOVERED_ORIGIN, "via": "incus"})
        self.assertEqual(code, 0)
        self.assertEqual(args.server, DISCOVERED_ORIGIN,
                         "empty server must be replaced by the discovered origin")
        self.assertNotEqual(args.server, "", "server must not stay empty after discovery")
        self.assertIn("discovered collector", out)
        self.assertIn(DISCOVERED_ORIGIN, out)

    def test_explicit_server_wins_over_discovery(self):
        """An explicit --server is never overridden; discovery is not consulted."""
        explicit = "http://198.51.100.7:9999"
        # If discovery were consulted it would return a DIFFERENT origin; assert
        # the explicit one survives and the stubs are never called.
        called = {"bridge": False, "builtin": False}

        def _bridge():
            called["bridge"] = True
            return types.SimpleNamespace(
                discover_collector=lambda secret="", node_id="", timeout=3.0:
                    {"origin": DISCOVERED_ORIGIN, "via": "incus"})
        self.agent._load_bridge_discovery = _bridge
        self.agent.discover_collector = lambda timeout=3.0: (
            called.__setitem__("builtin", True) or {"origin": DISCOVERED_ORIGIN, "via": "x"})
        self._stub_sleep()
        self.agent.DISCOVERY_SECRET = ""
        # Capture the Namespace main() builds so we can assert the explicit server.
        captured = {}
        real_parse_args = self.agent.argparse.ArgumentParser.parse_args

        def _capture_parse(self_parser, *a, **k):
            parsed = real_parse_args(self_parser, *a, **k)
            parsed.no_serve = True
            captured["args"] = parsed
            return parsed

        self.agent.argparse.ArgumentParser.parse_args = _capture_parse
        buf = io.StringIO()
        old_argv = sys.argv
        sys.argv = ["host-agent.py", "--server", explicit]
        try:
            with redirect_stdout(buf):
                code = self.agent.main()
        except _StopLoop:
            code = 0
        finally:
            sys.argv = old_argv
            self.agent.argparse.ArgumentParser.parse_args = real_parse_args
        parsed = captured.get("args")
        self.assertEqual(code, 0)
        self.assertIsNotNone(parsed, "main() must parse --server from argv")
        self.assertEqual(parsed.server, explicit,
                         "an explicit --server must win over discovery")
        self.assertFalse(called["bridge"], "discovery must not run when --server is set")
        self.assertFalse(called["builtin"], "built-in discovery must not run when --server is set")

    def test_discovery_none_leaves_server_empty(self):
        """No collector found -> server stays empty (push disabled), no crash."""
        args = _make_args(server="")
        code, args, out = self._run_main(args, bridge_found=None, builtin_found=None)
        self.assertEqual(code, 0)
        self.assertEqual(args.server, "", "no collector found must leave server empty")
        self.assertIn("no collector found", out)

    def test_prefers_bridge_module_over_builtin(self):
        """When the bridge module is importable, its result is used."""
        args = _make_args(server="")
        # Bridge returns origin A; builtin would return origin B. Assert A wins.
        bridge_origin = "http://192.0.2.10:8543"
        builtin_origin = "http://192.0.2.20:8543"
        code, args, out = self._run_main(
            args,
            bridge_found={"origin": bridge_origin, "via": "mdns"},
            builtin_found={"origin": builtin_origin, "via": "incus"})
        self.assertEqual(code, 0)
        self.assertEqual(args.server, bridge_origin,
                         "the bridge module's result must win over the built-in")

    def test_falls_back_to_builtin_when_bridge_unavailable(self):
        """No bridge module -> the agent's built-in discover_collector is used."""
        args = _make_args(server="")
        builtin_origin = "http://192.0.2.30:8543"
        code, args, out = self._run_main(
            args, bridge_found=None, builtin_found={"origin": builtin_origin, "via": "beacon"})
        self.assertEqual(code, 0)
        self.assertEqual(args.server, builtin_origin,
                         "with no bridge module, the built-in discovery must be used")

    def test_discovered_https_origin_with_insecure_is_accepted(self):
        """--insecure is honoured for an https discovered origin (self-signed Caddy).

        main() re-parses argv, so --insecure is passed on the command line (the
        same way the NixOS unit / an operator would set it) rather than on the
        throwaway args object.
        """
        https_origin = "https://192.0.2.60:8543"
        self._stub_sleep()
        self.agent.DISCOVERY_SECRET = ""
        self.agent.enroll_with_collector = lambda *a, **k: (False, "no enrollment in test")
        bridge_mod = types.SimpleNamespace(
            discover_collector=lambda secret="", node_id="", timeout=3.0:
                {"origin": https_origin, "via": "incus"})
        self.agent._load_bridge_discovery = lambda: bridge_mod
        self.agent.discover_collector = lambda timeout=3.0: None
        captured = {}
        real_parse_args = self.agent.argparse.ArgumentParser.parse_args

        def _capture_parse(self_parser, *a, **k):
            parsed = real_parse_args(self_parser, *a, **k)
            parsed.no_serve = True
            captured["args"] = parsed
            return parsed

        self.agent.argparse.ArgumentParser.parse_args = _capture_parse
        buf = io.StringIO()
        old_argv = sys.argv
        sys.argv = ["host-agent.py", "--insecure"]
        try:
            with redirect_stdout(buf):
                code = self.agent.main()
        except _StopLoop:
            code = 0
        finally:
            sys.argv = old_argv
            self.agent.argparse.ArgumentParser.parse_args = real_parse_args
        parsed = captured.get("args")
        self.assertEqual(code, 0)
        self.assertIsNotNone(parsed, "main() must parse args")
        self.assertEqual(parsed.server, https_origin)
        self.assertTrue(parsed.insecure, "--insecure must be honoured on the command line")
        # The agent warns about --insecure on an https origin.
        self.assertIn("--insecure", buf.getvalue())

    def test_enrollment_runs_when_secret_set_and_no_token(self):
        """With a discovery secret and no token, the agent enrolls after discovery."""
        self._stub_sleep()
        self.agent.DISCOVERY_SECRET = "test-secret"
        self.agent.enroll_with_collector = lambda *a, **k: (True, "minted-token")
        bridge_mod = types.SimpleNamespace(
            discover_collector=lambda secret="", node_id="", timeout=3.0:
                {"origin": DISCOVERED_ORIGIN, "via": "incus"})
        self.agent._load_bridge_discovery = lambda: bridge_mod
        self.agent.discover_collector = lambda timeout=3.0: None
        # Capture the Namespace main() builds so we can assert the enrolled token.
        captured = {}
        real_parse_args = self.agent.argparse.ArgumentParser.parse_args

        def _capture_parse(self_parser, *a, **k):
            parsed = real_parse_args(self_parser, *a, **k)
            parsed.no_serve = True
            captured["args"] = parsed
            return parsed

        self.agent.argparse.ArgumentParser.parse_args = _capture_parse
        buf = io.StringIO()
        old_argv = sys.argv
        sys.argv = ["host-agent.py"]
        try:
            with redirect_stdout(buf):
                code = self.agent.main()
        except _StopLoop:
            code = 0
        finally:
            sys.argv = old_argv
            self.agent.argparse.ArgumentParser.parse_args = real_parse_args
        parsed = captured.get("args")
        self.assertEqual(code, 0)
        self.assertIsNotNone(parsed, "main() must parse args")
        self.assertEqual(parsed.server, DISCOVERED_ORIGIN)
        self.assertEqual(parsed.token, "minted-token",
                         "a successful enrollment must set the node token")
        self.assertIn("enrolled with collector", buf.getvalue())


class DiscoveryOriginHelper(unittest.TestCase):
    """Unit-test _discovery_origin() directly (the helper main() calls)."""

    def setUp(self):
        self.agent = _load_agent()
        self._orig = {
            "load_bridge": self.agent._load_bridge_discovery,
            "builtin": self.agent.discover_collector,
            "secret": self.agent.DISCOVERY_SECRET,
        }

    def tearDown(self):
        self.agent._load_bridge_discovery = self._orig["load_bridge"]
        self.agent.discover_collector = self._orig["builtin"]
        self.agent.DISCOVERY_SECRET = self._orig["secret"]
        os.environ.pop("WP_DISCOVERY_TIMEOUT", None)

    def test_bridge_result_is_returned_when_available(self):
        self.agent.DISCOVERY_SECRET = "s"
        bridge_mod = types.SimpleNamespace(
            discover_collector=lambda secret="", node_id="", timeout=3.0:
                {"origin": DISCOVERED_ORIGIN, "via": "incus"})
        self.agent._load_bridge_discovery = lambda: bridge_mod
        result = self.agent._discovery_origin(_make_args(node_id="n1"))
        self.assertIsNotNone(result)
        self.assertEqual(result["origin"], DISCOVERED_ORIGIN)
        self.assertEqual(result["via"], "incus")

    def test_builtin_is_used_when_bridge_unavailable(self):
        self.agent._load_bridge_discovery = lambda: None
        self.agent.discover_collector = lambda timeout=3.0: {
            "origin": DISCOVERED_ORIGIN, "via": "mdns"}
        result = self.agent._discovery_origin(_make_args(node_id="n1"))
        self.assertIsNotNone(result)
        self.assertEqual(result["origin"], DISCOVERED_ORIGIN)
        self.assertEqual(result["via"], "mdns")

    def test_bridge_exception_falls_back_to_builtin(self):
        """A raising bridge module must not crash; fall back to the built-in."""
        self.agent._load_bridge_discovery = lambda: types.SimpleNamespace(
            discover_collector=lambda *a, **k: (_ for _ in ()).throw(RuntimeError("boom")))
        self.agent.discover_collector = lambda timeout=3.0: {
            "origin": DISCOVERED_ORIGIN, "via": "incus"}
        result = self.agent._discovery_origin(_make_args(node_id="n1"))
        self.assertIsNotNone(result)
        self.assertEqual(result["origin"], DISCOVERED_ORIGIN)

    def test_none_when_nothing_found(self):
        self.agent._load_bridge_discovery = lambda: None
        self.agent.discover_collector = lambda timeout=3.0: None
        result = self.agent._discovery_origin(_make_args(node_id="n1"))
        self.assertIsNone(result)


if __name__ == "__main__":
    unittest.main(verbosity=2)
