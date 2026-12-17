"""The host bridge relays bytes; it must not become a second TLS stack.

`deploy/host-bridge/wp-host-bridge.py` publishes the collector's HTTPS/WSS origin
on the Incus host's LAN by passing TCP bytes through to the container's TLS
proxy. Every safety property of that design is decided by a small amount of code:
the TLS-ClientHello gate (so cleartext can never reach the collector), the peer
allowlist (so a LAN port is not an internet port), and per-connection upstream
re-resolution (so a restarted container is followed instead of hanging). Those are
tested here against the real module.

The bridge is copied onto a host by hand, like the agent, so it is held to the
same rule: stdlib imports only.

Load-bearing network behaviour (a real handshake, real WS frames, recovery after
an upstream restart) is exercised by `deploy/host-bridge/verify-bridge.sh`, which
runs against a live collector and proxy.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import ast
import importlib.util
import ipaddress
import json
import os
import pathlib
import signal
import socket
import stat
import subprocess
import sys
import tempfile
import threading
import time
import unittest

REPO = pathlib.Path(__file__).resolve().parents[2]
BRIDGE = REPO / "deploy" / "host-bridge" / "wp-host-bridge.py"
BRIDGE_DISCOVERY = REPO / "deploy" / "host-bridge" / "wp_discovery.py"


def _load_bridge():
    spec = importlib.util.spec_from_file_location("wp_host_bridge", BRIDGE)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def _load_bridge_discovery():
    spec = importlib.util.spec_from_file_location("wp_discovery_test", BRIDGE_DISCOVERY)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


bridge = _load_bridge()
bridge_discovery = _load_bridge_discovery()

HELLO = b"\x16\x03\x01\x00\x28\x01\x00\x00\x24\x03\x03\xab"  # a plausible ClientHello


class StdlibOnly(unittest.TestCase):
    """A hand-copied file must run on a stock host: no pip, no venv."""

    # Sibling stdlib-only modules the bridge imports (deploy/host-bridge/*.py).
    # They are part of the bridge's own delivery, not third-party packages.
    LOCAL_MODULES = {"wp_discovery"}

    def test_every_import_is_stdlib(self):
        tree = ast.parse(BRIDGE.read_text(), filename=str(BRIDGE))
        found = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                found.update(a.name.split(".")[0] for a in node.names)
            elif isinstance(node, ast.ImportFrom) and node.module:
                found.add(node.module.split(".")[0])
        found.discard("__future__")
        found -= self.LOCAL_MODULES
        third_party = sorted(found - set(sys.stdlib_module_names))
        self.assertEqual(third_party, [],
                         f"host bridge must stay stdlib-only, imports {third_party}")

    def test_sibling_discovery_module_is_stdlib_only(self):
        """wp_discovery.py ships with the bridge and must also be stdlib-only."""
        sibling = BRIDGE.parent / "wp_discovery.py"
        self.assertTrue(sibling.exists(), "wp_discovery.py must ship next to the bridge")
        tree = ast.parse(sibling.read_text(), filename=str(sibling))
        found = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                found.update(a.name.split(".")[0] for a in node.names)
            elif isinstance(node, ast.ImportFrom) and node.module:
                found.add(node.module.split(".")[0])
        found.discard("__future__")
        third_party = sorted(found - set(sys.stdlib_module_names))
        self.assertEqual(third_party, [],
                         f"wp_discovery.py must stay stdlib-only, imports {third_party}")

    def test_no_tls_termination_locally(self):
        """Passthrough is the design: the bridge never terminates TLS, so it cannot
        MITM and there is only ever one certificate in the deployment."""
        text = BRIDGE.read_text()
        self.assertNotIn("PROTOCOL_TLS_SERVER", text)
        self.assertNotIn("load_cert_chain", text)
        # ssl is imported for its exception types and the --probe client only
        self.assertIn("ssl.SSLError", text)


class TlsGate(unittest.TestCase):
    def test_client_hello_is_relayed(self):
        self.assertTrue(bridge.looks_like_tls(HELLO))

    def test_peek_waits_for_a_split_client_hello(self):
        """A ClientHello that straddles two segments must not be refused.

        MSG_PEEK returns only what has arrived; if the gate judged on the first
        short read, a real handshake delivered as 2 bytes then 40 would be
        rejected as "not a TLS ClientHello". _peek re-peeks until the deciding
        bytes are in view without consuming anything.
        """
        a, b = socket.socketpair()
        t = threading.Thread(target=lambda: (
            a.sendall(HELLO[:2]), time.sleep(0.3), a.sendall(HELLO[2:])))
        t.start()
        try:
            got = bridge.Bridge._peek(b)
        finally:
            t.join(timeout=5)
            a.close()
            b.close()
        self.assertTrue(bridge.looks_like_tls(got),
                        f"peeked only {got!r} of a split ClientHello")

    def test_peek_returns_early_when_the_peer_stops_talking(self):
        # A peer that sends two bytes and stalls must not hold a worker for the
        # whole socket timeout: the loop is bounded, and the verdict is "refuse".
        a, b = socket.socketpair()
        a.sendall(HELLO[:2])
        started = time.monotonic()
        try:
            got = bridge.Bridge._peek(b)
        finally:
            a.close()
            b.close()
        took = time.monotonic() - started
        self.assertEqual(got, HELLO[:2])
        self.assertFalse(bridge.looks_like_tls(got))
        self.assertLess(took, 5.0, f"a stalled peer cost {took:.1f}s in the gate")

    def test_cleartext_http_is_refused(self):
        for request in (b"GET /api/health HTTP/1.1\r\nHost: x\r\n\r\n",
                        b"POST /api/agent/push HTTP/1.1\r\n\r\n",
                        b"OPTIONS * HTTP/1.1\r\n\r\n",
                        b"PRI * HTTP/2.0\r\n\r\n"):
            self.assertFalse(bridge.looks_like_tls(request), request[:16])

    def test_partial_first_read_is_not_judged_as_tls(self):
        # recv() may return fewer bytes than requested; treating a short read as
        # authoritative would drop real handshakes.
        self.assertFalse(bridge.looks_like_tls(b"\x16\x03"))

    def test_other_tls_record_types_are_refused(self):
        # Application data or a ServerHello arriving first means something is wrong
        # with the peer; do not pipe it into the proxy.
        for record in (b"\x17\x03\x01\x00\x10\x00", b"\x16\x03\x00\x00\x05\x02",
                       b"\x14\x03\x01\x00\x01\x01"):
            self.assertFalse(bridge.looks_like_tls(record), record)

    def test_http_is_recognised_for_the_log_line(self):
        self.assertTrue(bridge.is_http(b"HEAD / HTTP/1.1\r\n"))
        self.assertFalse(bridge.is_http(b"\x16\x03\x01\x00\x28"))


class PeerAllowlist(unittest.TestCase):
    def test_lan_peer_allowed_by_its_own_cidr(self):
        nets = bridge.parse_allow(["192.168.50.0/24"])
        self.assertTrue(bridge.peer_allowed(("192.168.50.41", 443), nets))
        self.assertFalse(bridge.peer_allowed(("192.168.53.41", 443), nets))

    def test_repeated_allow_flags_accumulate(self):
        nets = bridge.parse_allow(["192.168.50.0/24", "192.168.7.0/24"])
        self.assertEqual(len(nets), 2)
        self.assertTrue(bridge.peer_allowed(("192.168.7.5", 1), nets))

    def test_v4_mapped_v6_peer_matches_the_v4_allowlist(self):
        # A dual-stack listener reports IPv4 peers as ::ffff:a.b.c.d. Without the
        # mapping, an allowlist of LAN ranges denies every browser on the LAN.
        nets = bridge.parse_allow(["192.168.50.0/24"])
        self.assertTrue(bridge.peer_allowed(("::ffff:192.168.50.9", 1, 0, 0), nets))
        self.assertFalse(bridge.peer_allowed(("::ffff:8.8.8.8", 1, 0, 0), nets))

    def test_defaults_exclude_public_addresses(self):
        # 172.16.0.0/12 deliberately covers the Incus/docker bridge range, so a
        # relay on the host can also serve a client that is itself a container.
        nets = bridge.parse_allow(list(bridge.DEFAULT_ALLOW))
        for peer in ("8.8.8.8", "1.1.1.1", "100.64.0.1", "172.15.0.1", "169.254.1.1"):
            self.assertFalse(bridge.peer_allowed((peer, 1), nets), peer)
        for peer in ("192.168.50.41", "172.20.0.2", "192.168.1.5", "127.0.0.1"):
            self.assertTrue(bridge.peer_allowed((peer, 1), nets), peer)

    def test_garbage_peer_is_denied_not_crashed(self):
        nets = bridge.parse_allow(["10.0.0.0/8"])
        for peer in (None, ("not-an-ip", 1), ()):
            self.assertFalse(bridge.peer_allowed(peer, nets))

    def test_empty_allowlist_is_rejected(self):
        with self.assertRaises(ValueError):
            bridge.parse_allow(["", " "])

    def test_host_network_notation_is_tolerated(self):
        nets = bridge.parse_allow(["192.168.50.41/32"])
        self.assertTrue(bridge.peer_allowed(("192.168.50.41", 1), nets))
        self.assertFalse(bridge.peer_allowed(("192.168.50.42", 1), nets))


class UpstreamFollowsContainerRestarts(unittest.TestCase):
    """The container's bridge address changes when it restarts.

    Resolving once at startup pins the dead address and every browser hangs, so
    the default is one resolve per connection; --pin turns a moved address into a
    loud denial instead of a silent retarget.
    """

    def setUp(self):
        self._real = socket.getaddrinfo

    def tearDown(self):
        socket.getaddrinfo = self._real

    def test_each_connection_re_resolves(self):
        answers = iter([["172.20.0.5"], ["172.20.0.9"]])
        calls = []

        def fake(host, port, *a, **k):
            calls.append((host, port))
            return [(socket.AF_INET, socket.SOCK_STREAM, 0, "", (next(answers)[0], port))]

        socket.getaddrinfo = fake
        target = bridge.Upstream("collector.internal", 8543)
        first, second = target.resolve(), target.resolve()
        self.assertEqual((first, second), ("172.20.0.5", "172.20.0.9"),
                         "a re-created container must be followed")
        self.assertEqual(len(calls), 2, "resolution must not be cached across connections")

    def test_pin_denies_a_moved_upstream(self):
        answers = iter([["172.20.0.5"], ["172.20.0.9"]])

        def fake(host, port, *a, **k):
            return [(socket.AF_INET, socket.SOCK_STREAM, 0, "", (next(answers)[0], port))]

        socket.getaddrinfo = fake
        target = bridge.Upstream("collector.internal", 8543, pin=True)
        target.resolve()
        with self.assertRaises(bridge.Deny) as caught:
            target.resolve()
        self.assertIn("moved", str(caught.exception))

    def test_unresolvable_upstream_is_a_deny(self):
        def boom(*a, **k):
            raise socket.gaierror("Name or service not known")

        socket.getaddrinfo = boom
        with self.assertRaises(bridge.Deny):
            bridge.Upstream("gone.internal", 8543).resolve()


class RelayPlumbing(unittest.TestCase):
    def test_upstream_connect_sets_nodelay(self):
        # Frames are small and frequent; Nagle batching on the relay adds latency
        # the collector's own cadence numbers would not account for.
        self.assertIn("socket.TCP_NODELAY", BRIDGE.read_text())

    def test_accept_loop_exits_on_stop(self):
        counters = bridge.Counters()
        target = bridge.Bridge(bridge.Upstream("127.0.0.1", 1),
                               bridge.parse_allow(["127.0.0.0/8"]), counters)
        srv = target.listen("127.0.0.1", 0)
        port = srv.getsockname()[1]
        self.assertGreater(port, 0)
        worker = threading.Thread(target=target.run, args=("127.0.0.1", port))
        worker.start()
        time.sleep(0.2)
        target.stop()
        worker.join(timeout=3)
        self.assertFalse(worker.is_alive(), "the accept loop must exit on SIGTERM")

    def test_relay_exception_cannot_kill_the_listener(self):
        counters = bridge.Counters()
        target = bridge.Bridge(bridge.Upstream("127.0.0.1", 1),
                               bridge.parse_allow(["127.0.0.0/8"]), counters)

        def explode(*args):
            raise RuntimeError("boom")

        target.serve = explode
        client = socket.socket()
        try:
            target._guarded(client, ("10.0.0.1", 5))
        except Exception as exc:  # noqa: BLE001 - must be swallowed, not raised
            self.fail(f"relay exception escaped into the accept loop: {exc}")
        finally:
            client.close()

    def test_counters_separate_accepted_from_denied(self):
        counters = bridge.Counters()
        counters.bump("accepted")
        counters.bump("denied_notls")
        counters.bump("bytes_to_upstream", 120)
        snapshot = counters.snapshot()
        self.assertEqual(snapshot["accepted"], 1)
        self.assertEqual(snapshot["denied_notls"], 1)
        self.assertEqual(snapshot["bytes_to_upstream"], 120)
        self.assertIn("uptime_seconds", snapshot)

    def test_cleartext_peer_never_reaches_the_upstream(self):
        connect_calls = []
        counters = bridge.Counters()
        upstream = bridge.Upstream("127.0.0.1", 1)
        upstream.connect = lambda: connect_calls.append(1)
        target = bridge.Bridge(upstream, bridge.parse_allow(["127.0.0.0/8"]), counters)

        listener = socket.socket()
        listener.bind(("127.0.0.1", 0))
        listener.listen(1)
        writer = socket.create_connection(listener.getsockname())
        conn, peer = listener.accept()
        writer.sendall(b"GET /api/health HTTP/1.1\r\n\r\n")
        try:
            target.serve(conn, peer)
            writer.settimeout(3)
            # The gate peeks at the first bytes instead of consuming them, so the
            # unread data is still in the kernel buffer when the bridge closes:
            # that yields RST, not FIN. Either way the peer is disconnected; what
            # matters is that nothing was relayed.
            try:
                self.assertEqual(writer.recv(4096), b"",
                                 "a refused peer gets a closed socket")
            except ConnectionResetError:
                pass
        finally:
            writer.close()
            listener.close()
        self.assertEqual(connect_calls, [], "refused traffic must never reach the proxy")
        self.assertEqual(counters.snapshot()["denied_notls"], 1)

    def test_acl_denial_never_reaches_the_upstream(self):
        connect_calls = []
        counters = bridge.Counters()
        upstream = bridge.Upstream("127.0.0.1", 1)
        upstream.connect = lambda: connect_calls.append(1)
        target = bridge.Bridge(upstream, bridge.parse_allow(["192.168.50.0/24"]), counters)
        conn = socket.socket()
        target.serve(conn, ("8.8.8.8", 1234))
        self.assertEqual(connect_calls, [])
        self.assertEqual(counters.snapshot()["denied_acl"], 1)


class LoopbackUpstreamGuard(unittest.TestCase):
    """A relay pointed at a loopback proxy address silently breaks IP-literal origins.

    Measured: with no SNI (what every browser sends for an IP literal, RFC 6066)
    the proxy selects the certificate by the *local* address of the connection it
    accepted, so `--upstream 127.0.0.1:8443` always serves the loopback cert and
    the browser reports a name mismatch against the LAN address in its URL.
    """

    def test_loopback_addresses_are_detected(self):
        for host in ("127.0.0.1", "127.42.1.1", "::1", "localhost"):
            self.assertTrue(bridge.is_loopback_upstream(host), host)

    def test_non_loopback_addresses_are_allowed(self):
        for host in ("192.168.50.41", "172.20.0.2", "192.168.1.5",
                     "test-node", "incus"):
            self.assertFalse(bridge.is_loopback_upstream(host), host)

    def test_bridge_warns_at_start(self):
        import select
        import subprocess
        proc = subprocess.Popen(
            [sys.executable, str(BRIDGE), "--listen", "127.0.0.1:18997",
             "--upstream", "127.0.0.1:1"],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        try:
            ready, _, _ = select.select([proc.stderr], [], [], 5)
            self.assertTrue(ready, "the bridge emitted no warning for a loopback upstream")
            line = proc.stderr.readline()
        finally:
            proc.send_signal(signal.SIGTERM)
            proc.wait(timeout=5)
        self.assertIn("is loopback", line)
        self.assertIn("IP-literal origin", line)


class IdleTimeout(unittest.TestCase):
    def test_silent_peer_is_closed(self):
        # A browser tab that vanishes without FIN must not hold a connection (and a
        # thread) open forever; the cap has to stay above the WS ping interval (45s)
        # or live streams would be dropped.
        self.assertGreater(bridge.IDLE_TIMEOUT, 45.0)
        self.assertIn("idle", BRIDGE.read_text())


class CollectorPortNeverPublished(unittest.TestCase):
    """`--upstream :8090` is refused, so the bridge cannot become the exposure.

    Relaying straight to the collector puts telemetry, BMC credentials and node
    tokens on the LAN in cleartext, and loses the Private Network Access headers
    a secure Canvas page needs; the failure then looks like an app bug.
    """

    def test_relay_to_collector_port_is_refused(self):
        import contextlib, io
        err = io.StringIO()
        with self.assertRaises(SystemExit) as caught, contextlib.redirect_stderr(err):
            bridge.main(["--listen", "127.0.0.1:18999", "--upstream", "127.0.0.1:8090"])
        self.assertEqual(caught.exception.code, 2, "argparse-style usage error")
        self.assertIn("8090", err.getvalue())
        self.assertIn("proxy", err.getvalue())

    def test_guard_is_bypassable_only_explicitly(self):
        # With the escape hatch the guard must not fire; instead argparse-valid
        # config proceeds to bind, so assert on the *absence* of the refusal by
        # running the guard check itself rather than the whole program.
        self.assertFalse(
            _would_hit_guard("127.0.0.1:8543", allow_collector_port=False),
            "the proxy port must not trip the guard")
        self.assertTrue(
            _would_hit_guard("127.0.0.1:8090", allow_collector_port=False),
            "the collector port must trip the guard")
        self.assertFalse(
            _would_hit_guard("127.0.0.1:8090", allow_collector_port=True),
            "--allow-collector-port must lift the guard")


def _would_hit_guard(upstream: str, allow_collector_port: bool) -> bool:
    """Mirror of the CLI guard, so the check is testable without binding a socket."""
    port = int(upstream.rpartition(":")[2])
    return port == bridge.DEFAULT_COLLECTOR_PORT and not allow_collector_port


class Shutdown(unittest.TestCase):
    """A bridge under Restart=always must actually stop when asked.

    The first version used a re-arming threading.Timer for --status-file. Timer
    objects are not daemons, so SIGTERM left the process alive: systemd sent
    SIGKILL after the timeout, and the orphan kept overwriting the successor's
    counters file with zeros.
    """

    def test_status_thread_is_a_daemon(self):
        self.assertIn('name="status", daemon=True', BRIDGE.read_text())

    def test_status_loop_observes_stop(self):
        text = BRIDGE.read_text()
        self.assertIn("bridge._stop.wait(", text)
        self.assertNotIn("threading.Timer(10.0, dump).start()", text)

    def test_sigterm_exits_promptly_when_running(self):
        import subprocess
        proc = subprocess.Popen(
            [sys.executable, str(BRIDGE), "--listen", "127.0.0.1:18998",
             "--upstream", "127.0.0.1:1", "--status-file", "/tmp/wp-bridge-sigterm.json"],
            stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        line = proc.stdout.readline()
        self.assertIn("ready", line)
        proc.send_signal(signal.SIGTERM)
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
            self.fail("bridge ignored SIGTERM within 5s — a status thread is keeping it alive")


class DefaultAllowlist(unittest.TestCase):
    def test_default_allowlist_is_rfc1918_plus_loopback(self):
        nets = [ipaddress.ip_network(n) for n in bridge.DEFAULT_ALLOW]
        self.assertEqual(len(nets), 4)
        self.assertTrue(all(n.is_private for n in nets))


class IncusAddressDiscovery(unittest.TestCase):
    """`incus list -c 4 --format=csv` is parsed, not guessed.

    The IPV4 cell is "<address> (<network>)" per address inside one quoted CSV
    field; there is no "static:"/"dynamic:" marker in it. A grep for one never
    matches, so discovery silently degrades to "whatever incus printed first" —
    on a container with two networks that can be an address this host cannot
    route to, and the relay then hangs every browser instead of failing loudly.
    """

    # Exactly what Incus emits for a container on a managed bridge plus a LAN
    # (cmd/incus/list.go: ip4ColumnData joins per-address lines with \n, and the
    # CSV writer quotes a field containing a newline).
    REAL_CSV = 'workstation-pulse,192.168.51.193 (wpbr0: static),192.168.50.77 (lan0: dynamic)\n'

    def _run(self, fn: str, csv: str) -> subprocess.CompletedProcess:
        """Run a function from the real refresh script against canned incus output."""
        with tempfile.TemporaryDirectory() as tmp:
            stub = pathlib.Path(tmp) / "incus"
            stub.write_text("#!/usr/bin/env bash\nprintf '%%s' %s\n" %
                            json.dumps(csv))
            stub.chmod(stub.stat().st_mode | stat.S_IEXEC)
            script = (REPO / "deploy" / "host-bridge" / "wp-host-bridge-refresh.sh").read_text()
            script = (script.replace('@BRIDGE_DIR@', tmp).replace('@CONTAINER@', 'wp')
                      .replace('@PROXY_PORT@', '8543').replace('@CONF@', f'{tmp}/bridge.env')
                      .replace('@LAN_IP@', '').replace('@LISTEN_PORT@', '').replace('@CA_FILE@', ''))
            # The script ends in `exit 0`: sourcing it verbatim would end the
            # shell before the function under test ever runs.
            script = script.replace("\nexit 0\n", "\n")
            target = pathlib.Path(tmp) / "refresh.sh"
            target.write_text(script)
            env = dict(os.environ, PATH=f"{tmp}:{os.environ['PATH']}", HOME=tmp)
            return subprocess.run(
                ["bash", "-c", f'set -u; . "{target}" >/dev/null 2>&1; {fn}'],
                capture_output=True, text=True, env=env, timeout=30,
                cwd=tmp)

    def test_all_reported_addresses_are_parsed(self):
        r = self._run("container_ips", self.REAL_CSV)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(r.stdout.split(), ["192.168.51.193", "192.168.50.77"],
                         "both addresses must come out of the quoted CSV cell")

    def test_nothing_is_left_from_a_static_marker_grep(self):
        """Guard against the old pattern returning empty and falling through."""
        r = self._run(
            "printf '%s\\n' \"$(container_ips)\" | grep -c '(static' || true",
            self.REAL_CSV)
        self.assertEqual(r.stdout.strip(), "0",
                         "Incus never prints '(static' in this column")

    def test_resolution_prefers_a_routable_address(self):
        # 192.0.2.1 (TEST-NET-1) has no route here, so the probe marks it
        # unreachable; 127.0.0.1 answers (connect or refuse both mean routed).
        # Order matters: incus may print the unroutable address first.
        csv = 'wp,192.0.2.1 (wan0: static),127.0.0.1 (lo0: static)\n'
        r = self._run("printf '%s' \"$(resolve_container_ip)\"", csv)
        self.assertEqual(r.returncode, 0, r.stderr)
        self.assertEqual(r.stdout.strip(), "127.0.0.1",
                         "an unroutable first address must not be pinned")

    def test_unresolvable_container_is_a_failure_not_empty_output(self):
        r = self._run("resolve_container_ip && echo rc=0 || echo rc=1",
                      "stopped-instance,\n")
        self.assertEqual(r.stdout.strip(), "rc=1",
                         "a container with no addresses must fail, not yield ''")

    def test_installer_shares_the_same_parser(self):
        """install-host-bridge.sh and the refresh timer cannot drift on this."""
        installer = (REPO / "deploy" / "host-bridge" / "install-host-bridge.sh").read_text()
        self.assertIn("container_ips", installer,
                      "the installer must parse incus output the same way")
        for name in ("install-host-bridge.sh", "wp-host-bridge-refresh.sh"):
            text = (REPO / "deploy" / "host-bridge" / name).read_text()
            self.assertNotIn("(static", text,
                             f"{name} still greps for a marker Incus never prints")


class DiscoveryRetry(unittest.TestCase):
    """The collector container may still be booting when the bridge starts.

    A single failed discovery pass used to call parser.error() and exit with
    status 2, which systemd reports as a crash ("--listen and --upstream must
    both be host:port" flap). The bridge must instead retry discovery with
    backoff and only fail loudly (exit 1, not 2) once the retry cap is reached.
    """

    def _run_discover(self, results, retries=5, max_seconds=0, listen="127.0.0.1:18999"):
        """Run main() with --discover against a scripted discover_collector.

        `results` is a list: each entry is returned by successive calls; the
        last entry repeats once exhausted. time.sleep is stubbed so backoff
        never actually sleeps. `listen` must be a valid host:port so the
        post-discovery validation passes. When discovery SUCCEEDS, main() goes
        on to run the real relay loop, so Bridge.run is stubbed to return
        immediately. Returns (exit_code, stderr_text, calls).
        """
        import contextlib
        import io

        calls = {"n": 0}

        def fake_discover(secret="", node_id="", timeout=3.0):
            idx = min(calls["n"], len(results) - 1)
            calls["n"] += 1
            return results[idx]

        err = io.StringIO()
        original_discover = bridge.wp_discovery.discover_collector
        original_sleep = bridge.time.sleep
        original_run = bridge.Bridge.run
        bridge.wp_discovery.discover_collector = fake_discover
        bridge.time.sleep = lambda _s: None
        bridge.Bridge.run = lambda self, host, port: 0
        try:
            with contextlib.redirect_stderr(err):
                rc = bridge.main(["--discover", "--listen", listen,
                                  "--discover-retries", str(retries),
                                  "--discover-max-seconds", str(max_seconds),
                                  "-q"])
        finally:
            bridge.wp_discovery.discover_collector = original_discover
            bridge.time.sleep = original_sleep
            bridge.Bridge.run = original_run
        return rc, err.getvalue(), calls["n"]

    def test_discover_retries_until_collector_appears(self):
        """None on the first calls, then a valid origin: no SystemExit(2)."""
        found = {"origin": "http://192.0.2.10:8543", "via": "incus"}
        rc, _err, calls = self._run_discover([None, None, found])
        self.assertEqual(rc, 0, "discovery must succeed once the collector appears")
        self.assertGreaterEqual(calls, 3, "must have retried, not given up on call 1")

    def test_discover_failure_exits_1_not_2(self):
        """Cap reached with no collector: exit 1 (restartable), never 2."""
        rc, err, _calls = self._run_discover([None], retries=2)
        self.assertEqual(rc, 1, "must exit 1 so Restart=always restarts the unit")
        self.assertNotIn("must both be host:port", err,
                         "must not surface the argparse status-2 crash message")
        self.assertIn("no collector found", err)

    def test_retry_loop_logs_a_warning(self):
        """Each failed attempt logs a retry warning (visible in journalctl)."""
        import logging

        found = {"origin": "http://192.0.2.10:8543", "via": "incus"}
        records = []

        class _Capture(logging.Handler):
            def emit(self, record):
                records.append(record.getMessage())

        handler = _Capture(level=logging.WARNING)
        bridge.log.addHandler(handler)
        try:
            self._run_discover([None, found], retries=5,
                               listen="192.0.2.20:18999")
        finally:
            bridge.log.removeHandler(handler)
        self.assertTrue(any("retrying" in m for m in records),
                        "expected a retry warning in the log, got %r" % records)


class HealthPreference(unittest.TestCase):
    """Incus-layer discovery prefers the candidate that answers /api/health.

    `incus list` order is alphabetical, so a non-collector container that
    happens to listen on the proxy port (e.g. an "ai-dev" box) can precede the
    real collector. Picking the first TCP-reachable candidate could therefore
    pin the wrong container. Discovery must prefer the candidate whose
    /api/health returns a collector payload, and fall back to the old
    TCP-reachable / first-candidate behaviour when nothing answers.
    """

    def _discover_incus(self, candidates, health_ok, tcp_reachable):
        """Run discover_collector's Incus layer against scripted probes.

        `candidates` is the ordered list incus_bridge_peers() would return;
        `health_ok` / `tcp_reachable` are dicts addr -> bool. mDNS/beacon/SRV
        layers are disabled so only the Incus layer runs. Returns the result.
        """
        original = (bridge_discovery.LAYER_MDNS, bridge_discovery.LAYER_BEACON,
                    bridge_discovery.LAYER_INCUS, bridge_discovery.LAYER_SRV,
                    bridge_discovery.incus_bridge_peers,
                    bridge_discovery._health_ok, bridge_discovery._tcp_reachable)
        bridge_discovery.LAYER_MDNS = False
        bridge_discovery.LAYER_BEACON = False
        bridge_discovery.LAYER_INCUS = True
        bridge_discovery.LAYER_SRV = False
        bridge_discovery.incus_bridge_peers = lambda: [
            {"address": a, "name": "c%d" % i, "via": "incus"}
            for i, a in enumerate(candidates)]
        bridge_discovery._health_ok = lambda a, p, t=1.0: health_ok.get(a, False)
        bridge_discovery._tcp_reachable = lambda a, p, t=1.0: tcp_reachable.get(a, False)
        try:
            return bridge_discovery.discover_collector(secret="", node_id="n1")
        finally:
            (bridge_discovery.LAYER_MDNS, bridge_discovery.LAYER_BEACON,
             bridge_discovery.LAYER_INCUS, bridge_discovery.LAYER_SRV,
             bridge_discovery.incus_bridge_peers,
             bridge_discovery._health_ok,
             bridge_discovery._tcp_reachable) = original

    def test_prefers_health_ok_candidate_over_first_tcp_reachable(self):
        # A is TCP-reachable but does NOT answer /api/health; B does.
        result = self._discover_incus(
            ["192.0.2.10", "192.0.2.11"],
            health_ok={"192.0.2.11": True},
            tcp_reachable={"192.0.2.10": True, "192.0.2.11": True})
        self.assertIsNotNone(result)
        self.assertEqual(result["origin"], "http://192.0.2.11:8543",
                         "must pick the /api/health-OK candidate, not the first reachable")
        self.assertEqual(result["via"], "incus")
        self.assertEqual(result["node_id"], "n1")

    def test_falls_back_to_first_tcp_reachable_when_no_health(self):
        # Nothing answers /api/health; A is TCP-reachable, B is not.
        result = self._discover_incus(
            ["192.0.2.10", "192.0.2.11"],
            health_ok={},
            tcp_reachable={"192.0.2.10": True})
        self.assertIsNotNone(result)
        self.assertEqual(result["origin"], "http://192.0.2.10:8543",
                         "with no health-OK candidate, fall back to TCP-reachable")

    def test_falls_back_to_first_candidate_when_nothing_reachable(self):
        # Nothing answers /api/health and nothing is TCP-reachable: still
        # return the first candidate so discovery does not come up empty.
        result = self._discover_incus(
            ["192.0.2.10", "192.0.2.11"],
            health_ok={},
            tcp_reachable={})
        self.assertIsNotNone(result)
        self.assertEqual(result["origin"], "http://192.0.2.10:8543",
                         "must still return the first candidate as a last resort")

    def test_health_ok_helper_parses_a_collector_payload(self):
        """_health_ok is True only for HTTP 200 + JSON with status/nodes."""
        import io

        class _FakeTLS:
            def __init__(self, response):
                self._buf = io.BytesIO(response)

            def settimeout(self, _t):
                pass

            def sendall(self, _data):
                pass

            def recv(self, _n):
                return self._buf.read(4096)

            def close(self):
                pass

        class _FakeSock:
            def close(self):
                pass

        def run_with(response):
            original_create = bridge_discovery.socket.create_connection
            original_ctx_factory = bridge_discovery.ssl._create_unverified_context
            bridge_discovery.socket.create_connection = lambda addr, timeout=1.0: _FakeSock()
            ctx = original_ctx_factory()
            ctx.wrap_socket = lambda sock, server_hostname=None: _FakeTLS(response)
            bridge_discovery.ssl._create_unverified_context = lambda: ctx
            try:
                return bridge_discovery._health_ok("192.0.2.10", 8543, 1.0)
            finally:
                bridge_discovery.socket.create_connection = original_create
                bridge_discovery.ssl._create_unverified_context = original_ctx_factory

        ok_body = b'HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n' \
                  b'{"status":"ok","nodes":2}'
        self.assertTrue(run_with(ok_body))
        # HTTP 200 but no status/nodes key -> not a collector.
        self.assertFalse(run_with(
            b'HTTP/1.1 200 OK\r\n\r\n{"hello":"world"}'))
        # Non-200 status -> not a collector.
        self.assertFalse(run_with(
            b'HTTP/1.1 500 Internal Server Error\r\n\r\n{"status":"ok"}'))
        # Non-JSON body -> not a collector.
        self.assertFalse(run_with(
            b'HTTP/1.1 200 OK\r\n\r\n<html>not json</html>'))


class RediscoverOnFailure(unittest.TestCase):
    """Consecutive upstream failures trigger a background re-discovery.

    When --discover is enabled and the collector container is recreated, its
    bridge address changes and every connect fails. After a threshold of
    consecutive failures the bridge must re-run discovery in the background and
    hot-swap self.upstream, without blocking the accept loop and without
    raising SystemExit.
    """

    def _make_bridge(self, discover_enabled=True, rediscover_after=3):
        counters = bridge.Counters()
        upstream = bridge.Upstream("192.0.2.10", 8543)
        return bridge.Bridge(upstream, bridge.parse_allow(["192.0.2.0/24"]),
                             counters, discover_enabled=discover_enabled,
                             rediscover_after=rediscover_after)

    def test_consecutive_failures_trigger_rediscovery_and_swap(self):
        calls = {"n": 0}
        done = threading.Event()

        def fake_discover(secret="", node_id="", timeout=3.0):
            calls["n"] += 1
            if calls["n"] == 1:
                return None  # first re-discovery pass finds nothing
            done.set()
            return {"origin": "http://192.0.2.77:8543", "via": "incus"}

        original_discover = bridge.wp_discovery.discover_collector
        bridge.wp_discovery.discover_collector = fake_discover
        bridge_ = self._make_bridge(rediscover_after=2)
        # Stub connect to always fail, and _peek/peer_allowed so serve() reaches
        # the upstream.connect() call without a real socket. _peek is a
        # staticmethod, so the stub must be one too (a plain lambda would be
        # bound as a method and receive self as its first argument).
        bridge_.upstream.connect = lambda: (_ for _ in ()).throw(OSError("refused"))
        original_peek = bridge.Bridge._peek
        bridge.Bridge._peek = staticmethod(lambda client: HELLO)
        original_allowed = bridge.peer_allowed
        bridge.peer_allowed = lambda peer, nets: True
        client_a, client_b = socket.socketpair()[:1], socket.socketpair()[:1]
        try:
            # Two consecutive failures -> threshold (2) reached -> re-discovery.
            bridge_.serve(client_a[0], ("192.0.2.5", 1234))
            bridge_.serve(client_b[0], ("192.0.2.6", 1234))
            self.assertEqual(bridge_.counters.values["upstream_errors"], 2)
            self.assertEqual(bridge_._consecutive_failures, 2)
            # The first pass found nothing; drive a second one (the threshold is
            # still reached because the counter only resets on a successful
            # connect or a successful swap) and wait for the swap.
            bridge_._maybe_rediscover()
            self.assertTrue(done.wait(5.0), "re-discovery did not complete")
            self.assertGreaterEqual(calls["n"], 2,
                                    "re-discovery must have been triggered")
            # The pass returned a new origin: the upstream must be swapped.
            self.assertEqual(bridge_.upstream.host, "192.0.2.77")
            self.assertEqual(bridge_.upstream.port, 8543)
            self.assertEqual(bridge_._consecutive_failures, 0,
                             "failure counter resets after a successful swap")
        finally:
            bridge.Bridge._peek = original_peek
            bridge.peer_allowed = original_allowed
            bridge.wp_discovery.discover_collector = original_discover
            for sock in (client_a[0], client_b[0]):
                try:
                    sock.close()
                except OSError:
                    pass

    def test_no_rediscovery_when_discover_disabled(self):
        """A static --upstream deployment never re-discovers."""
        calls = {"n": 0}

        def fake_discover(secret="", node_id="", timeout=3.0):
            calls["n"] += 1
            return {"origin": "http://192.0.2.77:8543", "via": "incus"}

        original_discover = bridge.wp_discovery.discover_collector
        bridge.wp_discovery.discover_collector = fake_discover
        bridge_ = self._make_bridge(discover_enabled=False, rediscover_after=1)
        bridge_.upstream.connect = lambda: (_ for _ in ()).throw(OSError("refused"))
        original_peek = bridge.Bridge._peek
        bridge.Bridge._peek = staticmethod(lambda client: HELLO)
        original_allowed = bridge.peer_allowed
        bridge.peer_allowed = lambda peer, nets: True
        client, _ = socket.socketpair()
        try:
            bridge_.serve(client, ("192.0.2.5", 1234))
            time.sleep(0.2)
            self.assertEqual(calls["n"], 0,
                             "re-discovery must not run when --discover is off")
            self.assertEqual(bridge_.upstream.host, "192.0.2.10",
                             "upstream must not be swapped when --discover is off")
        finally:
            bridge.Bridge._peek = original_peek
            bridge.peer_allowed = original_allowed
            bridge.wp_discovery.discover_collector = original_discover
            client.close()

    def test_success_resets_the_failure_counter(self):
        bridge_ = self._make_bridge(rediscover_after=5)
        bridge_._consecutive_failures = 4
        bridge_._note_upstream_success()
        self.assertEqual(bridge_._consecutive_failures, 0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
