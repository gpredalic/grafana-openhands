"""Unit tests proving health-preference discovery and hot-swap re-discovery.

These tests verify that:
1. _health_ok correctly identifies a collector via unverified HTTPS /api/health.
2. discover_collector() prefers the health-verified candidate over the first
   TCP-reachable one (proving it does NOT stop at the first open port).
3. Bridge tracks consecutive failures and fires background re-discovery.
4. _maybe_rediscover guards against concurrent re-discovery threads.

All network I/O is mocked; no real sockets or threads are created.
"""

import importlib.util
import json
import socket
import ssl
import sys
import threading
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest

# Load wp_discovery module from file path (same pattern as test_beacon_struct.py).
MODULE_PATH_DISCOVERY = Path(__file__).resolve().parent / "wp_discovery.py"
MODULE_PATH_BRIDGE = Path(__file__).resolve().parent / "wp-host-bridge.py"


def _load_discovery_module():
    spec = importlib.util.spec_from_file_location("wp_discovery", MODULE_PATH_DISCOVERY)
    module = importlib.util.module_from_spec(spec)
    sys.modules["wp_discovery"] = module
    spec.loader.exec_module(module)
    return module


def _load_bridge_module():
    spec = importlib.util.spec_from_file_location("wp_host_bridge", MODULE_PATH_BRIDGE)
    module = importlib.util.module_from_spec(spec)
    sys.modules["wp_host_bridge"] = module
    spec.loader.exec_module(module)
    return module


# Load both modules.
wp_discovery = _load_discovery_module()
wp_host_bridge = _load_bridge_module()

# Extract the functions/classes we need.
_health_ok = wp_discovery._health_ok
incus_bridge_peers = wp_discovery.incus_bridge_peers
discover_collector = wp_discovery.discover_collector
_tcp_reachable = wp_discovery._tcp_reachable

Bridge = wp_host_bridge.Bridge
Upstream = wp_host_bridge.Upstream


# --------------------------------------------------------------------------- #
# Test 1: _health_ok returns True on 200 + {"status":"ok"}
# --------------------------------------------------------------------------- #
def test_health_ok_returns_true_on_status_key():
    """_health_ok returns True when the server responds with 200 and JSON
    containing a 'status' key."""
    # Build a fake TLS socket that returns a 200 status line + JSON body.
    fake_tls = MagicMock()
    fake_tls.recv.side_effect = [
        b"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\n\r\n"
        b'{"status":"ok"}',
        b"",  # EOF
    ]
    fake_tls.settimeout = MagicMock()
    fake_tls.close = MagicMock()

    # Mock ssl context to return our fake TLS socket.
    fake_ctx = MagicMock()
    fake_ctx.wrap_socket.return_value = fake_tls

    # Mock socket.create_connection to return a dummy socket.
    fake_sock = MagicMock()
    fake_sock.close = MagicMock()

    with patch.object(wp_discovery.socket, "create_connection", return_value=fake_sock):
        with patch.object(wp_discovery.ssl, "_create_unverified_context", return_value=fake_ctx):
            result = _health_ok("192.168.1.100", 8543, timeout=1.0)

    assert result is True, "Expected True for 200 + {'status':'ok'}"


# --------------------------------------------------------------------------- #
# Test 2: _health_ok returns True on {"nodes":[...]} (no "status" key)
# --------------------------------------------------------------------------- #
def test_health_ok_returns_true_on_nodes_key():
    """_health_ok returns True when the server responds with 200 and JSON
    containing a 'nodes' key (the spec accepts 'status' OR 'nodes')."""
    fake_tls = MagicMock()
    fake_tls.recv.side_effect = [
        b"HTTP/1.1 200 OK\r\n\r\n"
        b'{"nodes":["node1","node2"]}',
        b"",
    ]
    fake_tls.settimeout = MagicMock()
    fake_tls.close = MagicMock()

    fake_ctx = MagicMock()
    fake_ctx.wrap_socket.return_value = fake_tls

    fake_sock = MagicMock()
    fake_sock.close = MagicMock()

    with patch.object(wp_discovery.socket, "create_connection", return_value=fake_sock):
        with patch.object(wp_discovery.ssl, "_create_unverified_context", return_value=fake_ctx):
            result = _health_ok("192.168.1.100", 8543, timeout=1.0)

    assert result is True, "Expected True for 200 + {'nodes':[...]}"


# --------------------------------------------------------------------------- #
# Test 3: _health_ok returns False on JSON without "status" or "nodes"
# --------------------------------------------------------------------------- #
def test_health_ok_returns_false_on_missing_key():
    """_health_ok returns False when the server responds with 200 but the JSON
    body has neither a 'status' nor a 'nodes' key."""
    fake_tls = MagicMock()
    fake_tls.recv.side_effect = [
        b"HTTP/1.1 200 OK\r\n\r\n"
        b'{"foo":1}',
        b"",
    ]
    fake_tls.settimeout = MagicMock()
    fake_tls.close = MagicMock()

    fake_ctx = MagicMock()
    fake_ctx.wrap_socket.return_value = fake_tls

    fake_sock = MagicMock()
    fake_sock.close = MagicMock()

    with patch.object(wp_discovery.socket, "create_connection", return_value=fake_sock):
        with patch.object(wp_discovery.ssl, "_create_unverified_context", return_value=fake_ctx):
            result = _health_ok("192.168.1.100", 8543, timeout=1.0)

    assert result is False, "Expected False for 200 + {'foo':1} (no status/nodes key)"


# --------------------------------------------------------------------------- #
# Test 4: _health_ok returns False on non-200 status line
# --------------------------------------------------------------------------- #
def test_health_ok_returns_false_on_non_200():
    """_health_ok returns False when the server responds with a non-200 status."""
    fake_tls = MagicMock()
    fake_tls.recv.side_effect = [
        b"HTTP/1.1 404 Not Found\r\n\r\n",
        b"",
    ]
    fake_tls.settimeout = MagicMock()
    fake_tls.close = MagicMock()

    fake_ctx = MagicMock()
    fake_ctx.wrap_socket.return_value = fake_tls

    fake_sock = MagicMock()
    fake_sock.close = MagicMock()

    with patch.object(wp_discovery.socket, "create_connection", return_value=fake_sock):
        with patch.object(wp_discovery.ssl, "_create_unverified_context", return_value=fake_ctx):
            result = _health_ok("192.168.1.100", 8543, timeout=1.0)

    assert result is False, "Expected False for 404 status line"


# --------------------------------------------------------------------------- #
# Test 5: _health_ok returns False on timeout/refused (OSError)
# --------------------------------------------------------------------------- #
def test_health_ok_returns_false_on_oserror():
    """_health_ok returns False when socket.create_connection raises OSError
    (timeout, refused, etc.)."""
    with patch.object(wp_discovery.socket, "create_connection", side_effect=OSError("Connection refused")):
        result = _health_ok("192.168.1.100", 8543, timeout=1.0)

    assert result is False, "Expected False on OSError (timeout/refused)"


# --------------------------------------------------------------------------- #
# Test 6: discover_collector prefers the health-verified candidate over the
# first TCP-reachable one (proving it does NOT stop at the first open port).
# --------------------------------------------------------------------------- #
def test_discover_collector_prefers_health_verified_candidate():
    """discover_collector() with LAYER_INCUS: mock incus_bridge_peers() to
    return two candidates where the FIRST (alphabetical) is a non-collector
    (_health_ok returns False for it) and the SECOND is the real collector
    (_health_ok returns True). Assert the returned origin uses the SECOND
    address (the health-verified one), NOT the first.
    """
    # Two candidates: first is a non-collector, second is the real collector.
    candidates = [
        {"address": "192.168.1.100", "name": "non-collector", "via": "incus"},
        {"address": "192.168.1.200", "name": "collector", "via": "incus"},
    ]

    # Mock incus_bridge_peers to return our candidates.
    with patch.object(wp_discovery, "incus_bridge_peers", return_value=candidates):
        # Mock _health_ok: False for the first, True for the second.
        def fake_health_ok(addr, port, timeout=1.0):
            return addr == "192.168.1.200"  # Only the second is a collector.

        with patch.object(wp_discovery, "_health_ok", side_effect=fake_health_ok):
            # Mock _tcp_reachable to return True for both (so the fallback
            # would pick the first if health-check didn't work).
            with patch.object(wp_discovery, "_tcp_reachable", return_value=True):
                result = discover_collector(secret="", node_id="test-node", timeout=3.0)

    # The result should use the SECOND address (the health-verified one).
    assert result is not None, "Expected a result from discover_collector"
    assert result["origin"] == "http://192.168.1.200:8543", (
        f"Expected origin to use the health-verified candidate (192.168.1.200), "
        f"got {result['origin']}"
    )
    assert result["via"] == "incus", "Expected via='incus'"
    assert result["node_id"] == "test-node", "Expected node_id to be passed through"


# --------------------------------------------------------------------------- #
# Test 7: _note_upstream_failure increments counter and calls _maybe_rediscover
# at the cap (when discover_enabled=True).
# --------------------------------------------------------------------------- #
def test_note_upstream_failure_calls_maybe_rediscover_at_cap():
    """With discover_enabled=True and rediscover_after=3, call
    _note_upstream_failure 3 times and assert _maybe_rediscover was invoked
    and _consecutive_failures reached 3."""
    # Create a mock upstream and nets/counters.
    fake_upstream = MagicMock(spec=Upstream)
    fake_upstream.host = "192.168.1.100"
    fake_upstream.port = 8543
    fake_upstream.pin = False

    fake_nets = MagicMock()
    fake_counters = MagicMock()

    # Create a Bridge with discover_enabled=True, rediscover_after=3.
    server = Bridge(
        upstream=fake_upstream,
        nets=fake_nets,
        counters=fake_counters,
        discover_enabled=True,
        rediscover_after=3,
    )

    # Mock _maybe_rediscover to track invocations.
    server._maybe_rediscover = MagicMock()

    # Call _note_upstream_failure 3 times.
    server._note_upstream_failure()
    server._note_upstream_failure()
    server._note_upstream_failure()

    # Assert _consecutive_failures reached 3.
    assert server._consecutive_failures == 3, (
        f"Expected _consecutive_failures to be 3, got {server._consecutive_failures}"
    )

    # Assert _maybe_rediscover was invoked exactly once (at the cap).
    assert server._maybe_rediscover.call_count == 1, (
        f"Expected _maybe_rediscover to be called once, got {server._maybe_rediscover.call_count}"
    )


# --------------------------------------------------------------------------- #
# Test 8: _note_upstream_failure does NOT call _maybe_rediscover when
# discover_enabled=False.
# --------------------------------------------------------------------------- #
def test_note_upstream_failure_does_not_rediscover_when_disabled():
    """With discover_enabled=False, assert _maybe_rediscover is NEVER invoked
    even after many failures."""
    fake_upstream = MagicMock(spec=Upstream)
    fake_upstream.host = "192.168.1.100"
    fake_upstream.port = 8543
    fake_upstream.pin = False

    fake_nets = MagicMock()
    fake_counters = MagicMock()

    # Create a Bridge with discover_enabled=False.
    server = Bridge(
        upstream=fake_upstream,
        nets=fake_nets,
        counters=fake_counters,
        discover_enabled=False,
        rediscover_after=3,
    )

    # Mock _maybe_rediscover to track invocations.
    server._maybe_rediscover = MagicMock()

    # Call _note_upstream_failure 5 times (well past the cap).
    for _ in range(5):
        server._note_upstream_failure()

    # Assert _maybe_rediscover was NEVER invoked.
    assert server._maybe_rediscover.call_count == 0, (
        f"Expected _maybe_rediscover to never be called when discover_enabled=False, "
        f"got {server._maybe_rediscover.call_count}"
    )

    # Assert _consecutive_failures stayed at 0 (early return).
    assert server._consecutive_failures == 0, (
        f"Expected _consecutive_failures to stay 0 when disabled, "
        f"got {server._consecutive_failures}"
    )


# --------------------------------------------------------------------------- #
# Test 9: _note_upstream_success resets _consecutive_failures to 0.
# --------------------------------------------------------------------------- #
def test_note_upstream_success_resets_counter():
    """_note_upstream_success resets _consecutive_failures to 0."""
    fake_upstream = MagicMock(spec=Upstream)
    fake_upstream.host = "192.168.1.100"
    fake_upstream.port = 8543
    fake_upstream.pin = False

    fake_nets = MagicMock()
    fake_counters = MagicMock()

    server = Bridge(
        upstream=fake_upstream,
        nets=fake_nets,
        counters=fake_counters,
        discover_enabled=True,
        rediscover_after=3,
    )

    # Increment the counter a few times.
    server._consecutive_failures = 5

    # Call _note_upstream_success.
    server._note_upstream_success()

    # Assert the counter was reset to 0.
    assert server._consecutive_failures == 0, (
        f"Expected _consecutive_failures to be reset to 0, got {server._consecutive_failures}"
    )


# --------------------------------------------------------------------------- #
# Test 10: _maybe_rediscover sets _rediscover_in_flight=True and starts a
# thread; a second call while in-flight returns without starting a second thread.
# --------------------------------------------------------------------------- #
def test_maybe_rediscover_guards_against_concurrent_threads():
    """_maybe_rediscover sets _rediscover_in_flight=True and starts a thread
    (mock threading.Thread so no real thread runs); a second call while
    in-flight returns without starting a second thread."""
    fake_upstream = MagicMock(spec=Upstream)
    fake_upstream.host = "192.168.1.100"
    fake_upstream.port = 8543
    fake_upstream.pin = False

    fake_nets = MagicMock()
    fake_counters = MagicMock()

    server = Bridge(
        upstream=fake_upstream,
        nets=fake_nets,
        counters=fake_counters,
        discover_enabled=True,
        rediscover_after=3,
    )

    # Mock threading.Thread to track invocations without starting real threads.
    mock_thread_class = MagicMock()
    mock_thread_instance = MagicMock()
    mock_thread_class.return_value = mock_thread_instance

    with patch.object(wp_host_bridge.threading, "Thread", mock_thread_class):
        # First call: should set _rediscover_in_flight=True and start a thread.
        server._maybe_rediscover()

        # Assert _rediscover_in_flight is True.
        assert server._rediscover_in_flight is True, (
            "Expected _rediscover_in_flight to be True after first call"
        )

        # Assert a thread was started.
        assert mock_thread_class.call_count == 1, (
            f"Expected threading.Thread to be called once, got {mock_thread_class.call_count}"
        )
        mock_thread_instance.start.assert_called_once()

        # Second call while in-flight: should return without starting a second thread.
        server._maybe_rediscover()

        # Assert no second thread was started.
        assert mock_thread_class.call_count == 1, (
            f"Expected threading.Thread to still be called once (no second thread), "
            f"got {mock_thread_class.call_count}"
        )


if __name__ == "__main__":
    pytest.main([__file__, "-v"])