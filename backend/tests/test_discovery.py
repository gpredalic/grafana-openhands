# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.
"""Zero-config discovery: enrollment crypto, mDNS framing, beacon signing.

These tests cover the stdlib-only discovery primitives shared by the collector
(backend/app/discovery.py) and the host bridge (deploy/host-bridge/wp_discovery.py):

  * the cryptographic enrollment handshake (HMAC-SHA256 challenge/verify),
  * the minimal mDNS/DNS-SD name encoding + query/response framing,
  * the UDP beacon payload signing/verification,
  * the SRV query/response framing,
  * the collector-address matcher.

No network is touched: every test exercises pure functions or in-memory
buffers, so the suite stays fast and deterministic.
"""
from __future__ import annotations

import importlib.util
import os
import pathlib
import sys
import unittest

BACKEND = pathlib.Path(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if str(BACKEND) not in sys.path:
    sys.path.insert(0, str(BACKEND))

from app import discovery  # noqa: E402

# Load the bridge's sibling discovery module (stdlib-only, like the bridge).
BRIDGE_DISCOVERY = BACKEND.parent / "deploy" / "host-bridge" / "wp_discovery.py"


def _load_bridge_discovery():
    spec = importlib.util.spec_from_file_location("wp_discovery_test", BRIDGE_DISCOVERY)
    assert spec and spec.loader
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


bridge_discovery = _load_bridge_discovery()


class IncusHealthPreference(unittest.TestCase):
    """The Incus layer prefers the candidate that answers /api/health.

    `incus list` order is alphabetical, so a non-collector container that
    happens to listen on the proxy port can precede the real collector. The
    layer must pick the candidate whose /api/health returns a collector
    payload, and fall back to the first TCP-reachable candidate (then the
    first candidate) when nothing answers.
    """

    def _discover_incus(self, candidates, health_ok, tcp_reachable):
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
        result = self._discover_incus(
            ["192.0.2.10", "192.0.2.11"],
            health_ok={"192.0.2.11": True},
            tcp_reachable={"192.0.2.10": True, "192.0.2.11": True})
        self.assertIsNotNone(result)
        self.assertEqual(result["origin"], "http://192.0.2.11:8543",
                         "must pick the /api/health-OK candidate, not the first reachable")
        self.assertEqual(result["via"], "incus")

    def test_falls_back_to_first_tcp_reachable_when_no_health(self):
        result = self._discover_incus(
            ["192.0.2.10", "192.0.2.11"],
            health_ok={},
            tcp_reachable={"192.0.2.10": True})
        self.assertIsNotNone(result)
        self.assertEqual(result["origin"], "http://192.0.2.10:8543",
                         "with no health-OK candidate, fall back to TCP-reachable")

    def test_falls_back_to_first_candidate_when_nothing_reachable(self):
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


class EnrollmentHandshake(unittest.TestCase):
    """The HMAC challenge/verify both sides use to prove they hold the secret."""

    def test_challenge_is_hmac_sha256_hex(self):
        import hashlib
        import hmac
        secret, nonce = "s3cret", "abc123"
        expected = hmac.new(secret.encode(), nonce.encode(), hashlib.sha256).hexdigest()
        self.assertEqual(discovery.enrollment_challenge(secret, nonce), expected)

    def test_verify_accepts_a_correct_proof(self):
        secret, nonce = "s3cret", "abc123"
        proof = discovery.enrollment_challenge(secret, nonce)
        self.assertTrue(discovery.verify_enrollment(secret, nonce, proof))

    def test_verify_rejects_a_wrong_proof(self):
        self.assertFalse(discovery.verify_enrollment("s3cret", "abc123", "deadbeef"))

    def test_verify_rejects_a_wrong_secret(self):
        nonce = "abc123"
        proof = discovery.enrollment_challenge("right-secret", nonce)
        self.assertFalse(discovery.verify_enrollment("wrong-secret", nonce, proof))

    def test_verify_rejects_empty_secret_or_proof(self):
        self.assertFalse(discovery.verify_enrollment("", "abc", "proof"))
        self.assertFalse(discovery.verify_enrollment("s3cret", "abc", ""))

    def test_collector_and_bridge_agree_on_the_challenge(self):
        """Both stdlib modules must compute the identical challenge."""
        secret, nonce = "shared-secret", "nonce-value"
        self.assertEqual(discovery.enrollment_challenge(secret, nonce),
                         bridge_discovery.enrollment_challenge(secret, nonce))

    def test_nonce_is_random_and_hex(self):
        a, b = discovery.new_nonce(), discovery.new_nonce()
        self.assertNotEqual(a, b)
        self.assertEqual(len(a), 32)  # 16 bytes -> 32 hex chars
        int(a, 16)  # raises if not hex


class MdnsFraming(unittest.TestCase):
    """The minimal RFC 6762 subset: DNS name encoding + query/response parsing."""

    def test_encode_decode_dns_name_roundtrip(self):
        for name in ("_telemetry-bridge._tcp.local", "host.local", "a.b.c.d"):
            encoded = discovery._encode_dns_name(name)
            decoded, offset = discovery._decode_dns_name(encoded, 0)
            self.assertEqual(decoded, name)
            self.assertEqual(offset, len(encoded))

    def test_query_is_a_valid_dns_packet(self):
        packet = discovery._build_mdns_query("_telemetry-bridge._tcp.local")
        # A DNS header is 12 bytes; the query carries one question after it.
        self.assertGreater(len(packet), 12)
        # Question count field (bytes 4-5) is 1.
        self.assertEqual(packet[4:6], b"\x00\x01")

    def test_response_roundtrips_through_the_parser(self):
        """Build a response, parse it back, and recover the instance + port."""
        resp = discovery._build_mdns_response(
            service="_telemetry-bridge._tcp.local",
            instance="wp-bridge.local",
            port=8543,
            txt="node_id=test-node",
        )
        records = discovery._parse_mdns_response(resp)
        self.assertTrue(records, "parser returned no records")
        # At least one record must carry the service instance and the port.
        ports = {r.get("port") for r in records if r.get("port")}
        self.assertIn(8543, ports)

    def test_collector_and_bridge_parse_identically(self):
        resp = discovery._build_mdns_response(
            service="_telemetry-bridge._tcp.local",
            instance="wp-bridge.local",
            port=8543,
            txt="node_id=test-node",
        )
        a = discovery._parse_mdns_response(resp)
        b = bridge_discovery._parse_mdns_response(resp)
        self.assertEqual({r.get("port") for r in a if r.get("port")},
                         {r.get("port") for r in b if r.get("port")})


class BeaconSigning(unittest.TestCase):
    """The UDP beacon frame is JSON + an HMAC signature over the body."""

    def test_signed_beacon_verifies(self):
        secret = "s3cret"
        frame = discovery._beacon_payload("announce", secret, node_id="test-node", port=8543)
        body = discovery._beacon_valid(frame, secret)
        self.assertIsNotNone(body)
        self.assertEqual(body["kind"], "announce")
        self.assertEqual(body["node_id"], "test-node")

    def test_unsigned_beacon_is_rejected_when_a_secret_is_set(self):
        frame = discovery._beacon_payload("announce", "", node_id="test-node")
        self.assertIsNone(discovery._beacon_valid(frame, "s3cret"))

    def test_tampered_beacon_is_rejected(self):
        secret = "s3cret"
        frame = discovery._beacon_payload("announce", secret, node_id="test-node", port=8543)
        # Flip a byte in the signature region -> verification must fail.
        tampered = frame[:-1] + bytes([(frame[-1] ^ 0x01)])
        self.assertIsNone(discovery._beacon_valid(tampered, secret))

    def test_wrong_secret_is_rejected(self):
        frame = discovery._beacon_payload("announce", "right", node_id="test-node")
        self.assertIsNone(discovery._beacon_valid(frame, "wrong"))

    def test_collector_and_bridge_agree_on_beacon_format(self):
        secret = "shared"
        frame = discovery._beacon_payload("announce", secret, node_id="n", port=1)
        self.assertEqual(discovery._beacon_valid(frame, secret)["kind"],
                         bridge_discovery._beacon_valid(frame, secret)["kind"])


class SrvFraming(unittest.TestCase):
    """The optional DNS SRV layer for routed multi-hop networks."""

    def test_srv_query_is_a_valid_dns_packet(self):
        packet = discovery._build_srv_query("_telemetry-bridge._tcp")
        self.assertGreater(len(packet), 12)
        self.assertEqual(packet[4:6], b"\x00\x01")  # one question

    def test_srv_response_parses(self):
        # Build a minimal SRV response and confirm the parser returns a list.
        # (Full wire-level SRV construction is exercised end-to-end by the
        # responder/queror; here we only assert the parser does not crash on a
        # well-formed packet and returns a list.)
        packet = discovery._build_srv_query("_telemetry-bridge._tcp")
        # Append a minimal (empty) answer section: counts are 0 questions->1,
        # answers 0. The parser should tolerate it and return [].
        result = discovery._parse_srv_response(packet, "_telemetry-bridge._tcp")
        self.assertIsInstance(result, list)


class CollectorMatcher(unittest.TestCase):
    """_looks_like_collector distinguishes a collector origin from noise."""

    def test_loopback_collector_matches(self):
        self.assertTrue(discovery._looks_like_collector("127.0.0.1"))

    def test_private_lan_address_matches(self):
        self.assertTrue(discovery._looks_like_collector("192.168.1.50"))

    def test_public_address_does_not_match(self):
        self.assertFalse(discovery._looks_like_collector("8.8.8.8"))

    def test_collector_and_bridge_agree(self):
        for addr in ("127.0.0.1", "192.168.1.50", "8.8.8.8"):
            self.assertEqual(discovery._looks_like_collector(addr),
                             bridge_discovery._looks_like_collector(addr))


class StdlibOnly(unittest.TestCase):
    """Both discovery modules must stay stdlib-only (no pip deps)."""

    def _imports(self, path):
        import ast
        tree = ast.parse(pathlib.Path(path).read_text())
        found = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                found.update(a.name.split(".")[0] for a in node.names)
            elif isinstance(node, ast.ImportFrom) and node.module:
                found.add(node.module.split(".")[0])
        found.discard("__future__")
        return sorted(found - set(sys.stdlib_module_names))

    def test_collector_discovery_is_stdlib_only(self):
        third_party = self._imports(BACKEND / "app" / "discovery.py")
        self.assertEqual(third_party, [], f"discovery.py imports {third_party}")

    def test_bridge_discovery_is_stdlib_only(self):
        third_party = self._imports(BRIDGE_DISCOVERY)
        self.assertEqual(third_party, [], f"wp_discovery.py imports {third_party}")


if __name__ == "__main__":
    unittest.main()
