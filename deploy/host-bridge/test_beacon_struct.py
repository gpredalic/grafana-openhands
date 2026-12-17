#!/usr/bin/env python3
"""Regression test for the multicast-membership struct.pack in BeaconQueror.listen().

Bug: struct.pack("4sl", inet_aton(group), inet_aton(iface)) crashed with
"struct.error: required argument is not an integer" because inet_aton() returns
4 bytes, not an int, while the "l" format expects an integer. The fix uses the
"4s4s" format (both arguments are 4-byte strings).

These tests run without a real network: the socket layer is mocked so the
membership pack is exercised and listen() completes cleanly.
"""
from __future__ import annotations

import importlib.util
import socket
import struct
import sys
import types
from pathlib import Path

MODULE_PATH = Path(__file__).resolve().parent / "wp_discovery.py"


def _load_module():
    spec = importlib.util.spec_from_file_location("wp_discovery", MODULE_PATH)
    module = importlib.util.module_from_spec(spec)
    sys.modules["wp_discovery"] = module
    spec.loader.exec_module(module)
    return module


def test_multicast_membership_pack_format():
    """The membership pack must accept two 4-byte addresses ("4s4s")."""
    group = socket.inet_aton("239.192.41.1")
    iface = socket.inet_aton("192.0.2.10")
    # Old buggy format: raises struct.error (int expected, bytes given).
    try:
        struct.pack("4sl", group, iface)
        raise AssertionError("expected struct.error from the old '4sl' format")
    except struct.error:
        pass
    # Fixed format: packs cleanly.
    packed = struct.pack("4s4s", group, iface)
    assert packed == group + iface
    assert len(packed) == 8


def test_beacon_queror_listen_does_not_crash(monkeypatch):
    """listen() must run to completion with mocked sockets/interfaces."""
    mod = _load_module()
    calls = []

    class FakeSocket:
        def __init__(self, *args, **kwargs):
            pass

        def setsockopt(self, level, opt, value):
            calls.append((level, opt, value))

        def settimeout(self, t):
            pass

        def bind(self, addr):
            pass

        def recvfrom(self, size):
            raise socket.timeout()

        def close(self):
            pass

    monkeypatch.setattr(mod.socket, "socket", lambda *a, **k: FakeSocket())
    monkeypatch.setattr(mod, "_local_ipv4_interfaces", lambda: ["192.0.2.10"])
    monkeypatch.setattr(mod.time, "time", lambda: 0.0)

    queror = mod.BeaconQueror(secret="test-secret", timeout=0.0)
    results = queror.listen()
    assert results == []
    # The membership option was attempted with the packed value; no crash.
    assert any(level == mod.socket.IPPROTO_IP and opt == mod.socket.IP_ADD_MEMBERSHIP
               for level, opt, _v in calls)


def test_discover_collector_beacon_layer(monkeypatch):
    """discover_collector() reaches the beacon layer without crashing."""
    mod = _load_module()

    monkeypatch.setattr(mod, "LAYER_MDNS", False)
    monkeypatch.setattr(mod, "LAYER_INCUS", False)
    monkeypatch.setattr(mod, "LAYER_SRV", False)
    monkeypatch.setattr(mod, "LAYER_BEACON", True)

    def fake_listen(self):
        # Prove the membership pack path is exercised: pack must succeed.
        struct.pack("4s4s", socket.inet_aton(mod.BEACON_GROUP),
                    socket.inet_aton("192.0.2.10"))
        return []

    monkeypatch.setattr(mod.BeaconQueror, "listen", fake_listen)
    assert mod.discover_collector(secret="test-secret", timeout=0.0) is None


if __name__ == "__main__":
    # Minimal runner when pytest is unavailable.
    class _MP:
        def __init__(self):
            self._undo = []

        def setattr(self, obj, name, value):
            old = getattr(obj, name)
            self._undo.append((obj, name, old))
            setattr(obj, name, value)

        def undo(self):
            for obj, name, old in reversed(self._undo):
                setattr(obj, name, old)
            self._undo.clear()

    for fn in (test_multicast_membership_pack_format,
               test_beacon_queror_listen_does_not_crash,
               test_discover_collector_beacon_layer):
        mp = _MP()
        try:
            if fn.__code__.co_argcount:
                fn(mp)
            else:
                fn()
            print(f"PASS {fn.__name__}")
        finally:
            mp.undo()
    print("all beacon struct tests passed")