#!/usr/bin/env python3
"""Workstation Pulse host-bridge discovery: find the collector with zero config.

This is the queror side of the discovery protocol, implemented as a stdlib-only
module that `wp-host-bridge.py` imports (or runs standalone). It mirrors the wire
format of `backend/app/discovery.py` byte-for-byte so the two stay in sync, but
carries no collector-side responder code — the bridge only ever *looks* for a
collector, it never advertises one.

Four layers, tried in order with automatic fallback (same as the collector side):

  a. mDNS / DNS-SD  — query ``_telemetry-bridge._tcp.local`` on 224.0.0.253:5353.
  b. UDP beacon     — listen for the collector's HMAC-signed beacon and send an
     enrollment challenge (shared WP_DISCOVERY_SECRET).
  c. Incus bridge   — inspect the Incus management bridge / neighbor table for a
     collector sitting on the host<->container bridge link.
  d. DNS SRV        — optional ``_telemetry-bridge._tcp`` SRV lookup.

Stdlib only (Python 3.9+), like the host agent and the bridge itself.
"""
from __future__ import annotations

import hashlib
import hmac
import ipaddress
import json
import os
import secrets
import socket
import ssl
import struct
import subprocess
import time
from typing import Optional

PROTOCOL_VERSION = 1
SERVICE_NAME = "_telemetry-bridge._tcp.local"
MDNS_GROUP = "224.0.0.253"
MDNS_PORT = 5353
BEACON_GROUP = "239.192.41.1"
BEACON_PORT = int(os.environ.get("WP_DISCOVERY_BEACON_PORT", "4370"))
BEACON_BROADCAST = os.environ.get("WP_DISCOVERY_BEACON_BROADCAST", "1") == "1"
DISCOVERY_SECRET = os.environ.get("WP_DISCOVERY_SECRET", "")
ANNOUNCE_INTERVAL = float(os.environ.get("WP_DISCOVERY_ANNOUNCE_SECONDS", "30"))

LAYER_MDNS = os.environ.get("WP_DISCOVERY_MDNS", "1") == "1"
LAYER_BEACON = os.environ.get("WP_DISCOVERY_BEACON", "1") == "1"
LAYER_INCUS = os.environ.get("WP_DISCOVERY_INCUS", "1") == "1"
LAYER_SRV = os.environ.get("WP_DISCOVERY_SRV", "1") == "1"


def enrollment_challenge(secret: str, nonce: str) -> str:
    return hmac.new(secret.encode(), nonce.encode(), hashlib.sha256).hexdigest()


def new_nonce() -> str:
    return secrets.token_hex(16)


def verify_enrollment(secret: str, nonce: str, proof: str) -> bool:
    if not secret or not proof:
        return False
    return hmac.compare_digest(enrollment_challenge(secret, nonce), proof)


# --------------------------------------------------------------------------- #
# mDNS wire helpers (identical to backend/app/discovery.py)
# --------------------------------------------------------------------------- #
def _encode_dns_name(name: str) -> bytes:
    out = b""
    for label in name.rstrip(".").split("."):
        if not label:
            continue
        raw = label.encode("idna") if not label.isascii() else label.encode()
        if len(raw) > 63:
            raw = raw[:63]
        out += bytes([len(raw)]) + raw
    return out + b"\x00"


def _decode_dns_name(data: bytes, offset: int) -> tuple[str, int]:
    labels: list[str] = []
    end = offset
    jumped = False
    while offset < len(data):
        length = data[offset]
        if length == 0:
            offset += 1
            end = offset
            break
        if length & 0xC0 == 0xC0:
            pointer = struct.unpack("!H", data[offset:offset + 2])[0] & 0x3FFF
            if not jumped:
                end = offset + 2
            jumped = True
            offset = pointer
            continue
        labels.append(data[offset + 1:offset + 1 + length].decode("utf-8", "replace"))
        offset += 1 + length
        end = offset
    return ".".join(labels), end


def _build_mdns_query(service: str, query_id: int = 0) -> bytes:
    header = struct.pack("!HHHHHH", query_id, 0x0000, 1, 0, 0, 0)
    question = _encode_dns_name(service) + struct.pack("!HH", 12, 1)
    return header + question


def _parse_mdns_response(data: bytes) -> list[dict]:
    if len(data) < 12:
        return []
    _qid, _flags, qdcount, ancount, _nscount, _arcount = struct.unpack("!HHHHHH", data[:12])
    offset = 12
    for _ in range(qdcount):
        _name, offset = _decode_dns_name(data, offset)
        offset += 4
    records: list[dict] = []
    for _ in range(ancount):
        name, offset = _decode_dns_name(data, offset)
        if offset + 10 > len(data):
            break
        rtype, rclass, ttl, rdlength = struct.unpack("!HHIH", data[offset:offset + 10])
        offset += 10
        rdata = data[offset:offset + rdlength]
        offset += rdlength
        rec: dict = {"type": rtype, "name": name, "ttl": ttl}
        if rtype == 33 and rdlength >= 6:
            _priority, _weight, port = struct.unpack("!HHH", rdata[:6])
            target, _ = _decode_dns_name(rdata, 6)
            rec["port"] = port
            rec["target"] = target
        elif rtype == 16:
            rec["txt"] = rdata
        elif rtype == 1:
            if rdlength == 4:
                rec["address"] = socket.inet_ntoa(rdata)
        records.append(rec)
    return records


def _local_ipv4_interfaces() -> list[str]:
    out: list[str] = []
    try:
        for name in os.listdir("/sys/class/net"):
            if name == "lo":
                continue
            path = f"/sys/class/net/{name}"
            try:
                if not os.path.exists(f"{path}/carrier"):
                    continue
            except OSError:
                continue
            addr = _run(["ip", "-4", "-o", "addr", "show", "dev", name]).strip()
            if addr:
                first = addr.split()[3].split("/")[0] if len(addr.split()) >= 4 else ""
                if first:
                    out.append(first)
    except OSError:
        pass
    return out


def _run(cmd: list[str], timeout: float = 4.0) -> str:
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=timeout, check=False)
        return proc.stdout.decode("utf-8", "replace")
    except (OSError, subprocess.TimeoutExpired):
        return ""


class MdnsQueror:
    def __init__(self, service: str = SERVICE_NAME, timeout: float = 3.0):
        self.service = service
        self.timeout = timeout

    def query(self) -> list[dict]:
        results: list[dict] = []
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            sock.settimeout(self.timeout)
            sock.sendto(_build_mdns_query(self.service), (MDNS_GROUP, MDNS_PORT))
            deadline = time.time() + self.timeout
            while time.time() < deadline:
                try:
                    data, _addr = sock.recvfrom(2048)
                except socket.timeout:
                    break
                except OSError:
                    break
                results.extend(_parse_mdns_response(data))
            sock.close()
        except OSError:
            pass
        return results


# --------------------------------------------------------------------------- #
# Beacon layer
# --------------------------------------------------------------------------- #
def _beacon_payload(kind: str, secret: str, **fields) -> bytes:
    body = {"v": PROTOCOL_VERSION, "kind": kind, "ts": time.time(), **fields}
    raw = json.dumps(body, sort_keys=True).encode()
    sig = hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest() if secret else ""
    return json.dumps({"body": body, "sig": sig}).encode()


def _beacon_valid(data: bytes, secret: str) -> Optional[dict]:
    try:
        frame = json.loads(data.decode())
        body = frame["body"]
        sig = frame.get("sig", "")
    except (ValueError, KeyError, TypeError):
        return None
    if not secret:
        return None
    raw = json.dumps(body, sort_keys=True).encode()
    if not hmac.compare_digest(hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest(), sig):
        return None
    return body


class BeaconQueror:
    def __init__(self, secret: str, timeout: float = 3.0):
        self.secret = secret
        self.timeout = timeout

    def listen(self) -> list[dict]:
        results: list[dict] = []
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            sock.settimeout(self.timeout)
            sock.bind(("", 0))
            for iface in _local_ipv4_interfaces():
                try:
                    mreq = struct.pack("4s4s", socket.inet_aton(BEACON_GROUP),
                                       socket.inet_aton(iface))
                    sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, mreq)
                except OSError:
                    continue
            deadline = time.time() + self.timeout
            while time.time() < deadline:
                try:
                    data, _addr = sock.recvfrom(4096)
                except socket.timeout:
                    break
                except OSError:
                    break
                body = _beacon_valid(data, self.secret)
                if body and body.get("kind") == "announce":
                    results.append(body)
            sock.close()
        except OSError:
            pass
        return results

    def enroll(self, origin: str, node_id: str) -> bool:
        if not self.secret:
            return False
        nonce = new_nonce()
        proof = enrollment_challenge(self.secret, nonce)
        payload = _beacon_payload("enroll", self.secret, nonce=nonce,
                                  origin=origin, node_id=node_id)
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.settimeout(3.0)
            host, _, port = origin.rpartition(":")
            sock.sendto(payload, (host or origin, int(port or BEACON_PORT)))
            sock.close()
            return True
        except (OSError, ValueError):
            return False


# --------------------------------------------------------------------------- #
# Incus bridge / neighbor layer
# --------------------------------------------------------------------------- #
def _looks_like_collector(addr: str) -> bool:
    try:
        ip = ipaddress.ip_address(addr)
    except ValueError:
        return False
    return ip.is_private or ip.is_loopback


# Interface names that are never the host-reachable Incus bridge link: the
# Docker bridge, Linux bridge/veth plumbing, and loopback. A container running
# both Incus networking and Docker reports docker0 alongside eth0, and dict
# iteration order is arbitrary, so docker0 can come first and be unreachable
# from the host. Filter on the interface NAME (the state.network dict key).
_SKIP_IFACE_PREFIXES = ("docker0", "br-", "veth")
_SKIP_IFACE_NAMES = ("lo",)


def _is_internal_iface(iface: str) -> bool:
    return iface in _SKIP_IFACE_NAMES or iface.startswith(_SKIP_IFACE_PREFIXES)


def _tcp_reachable(addr: str, port: int, timeout: float = 1.0) -> bool:
    """True only if a TCP connect to (addr, port) succeeds within timeout."""
    try:
        sock = socket.create_connection((addr, port), timeout=timeout)
    except OSError:
        return False
    try:
        sock.close()
    except OSError:
        pass
    return True


def _health_ok(addr: str, port: int, timeout: float = 1.0) -> bool:
    """True only if https://{addr}:{port}/api/health answers with a collector
    health payload (HTTP 200 + a JSON body carrying a "status" or "nodes" key).

    This is a fast, UNVERIFIED probe used only to tell a real collector apart
    from a non-collector container that happens to listen on the same port:
    the certificate is the container's self-signed one, so verification is
    deliberately disabled. Stdlib only (ssl + socket), like the rest of this
    module. Any error (timeout, refused, non-JSON, missing key) is False.
    """
    sock = None
    try:
        sock = socket.create_connection((addr, port), timeout=timeout)
        ctx = ssl._create_unverified_context()
        try:
            tls = ctx.wrap_socket(sock, server_hostname=addr)
        except (ssl.SSLError, OSError):
            return False
        try:
            tls.settimeout(timeout)
            request = (
                "GET /api/health HTTP/1.1\r\n"
                "Host: %s:%d\r\n"
                "Connection: close\r\n"
                "Accept: application/json\r\n"
                "\r\n" % (addr, port)
            )
            tls.sendall(request.encode("ascii"))
            chunks = []
            while True:
                chunk = tls.recv(4096)
                if not chunk:
                    break
                chunks.append(chunk)
                if sum(len(c) for c in chunks) > 65536:
                    break
        finally:
            try:
                tls.close()
            except OSError:
                pass
        raw = b"".join(chunks)
        head, _, body = raw.partition(b"\r\n\r\n")
        status_line = head.split(b"\r\n", 1)[0]
        parts = status_line.split()
        if len(parts) < 2 or not parts[1].isdigit() or int(parts[1]) != 200:
            return False
        try:
            payload = json.loads(body.decode("utf-8", "replace"))
        except (ValueError, UnicodeDecodeError):
            return False
        return isinstance(payload, dict) and ("status" in payload or "nodes" in payload)
    except OSError:
        return False
    finally:
        if sock is not None:
            try:
                sock.close()
            except OSError:
                pass


def incus_bridge_peers() -> list[dict]:
    peers: list[dict] = []
    if _run(["which", "incus"]).strip():
        out = _run(["incus", "list", "--format", "json"])
        if out.strip():
            try:
                rows = json.loads(out)
                for row in rows:
                    name = row.get("name", "")
                    addrs = (row.get("state", {}).get("network", {}) or {})
                    for iface, info in addrs.items():
                        if _is_internal_iface(iface):
                            continue
                        for entry in (info.get("addresses") or []):
                            addr = entry.get("address", "")
                            if _looks_like_collector(addr):
                                peers.append({"address": addr, "name": name,
                                              "via": "incus"})
            except (ValueError, KeyError, TypeError):
                pass
    if not peers:
        out = _run(["ip", "-4", "neigh"])
        for line in out.splitlines():
            parts = line.split()
            if len(parts) >= 5 and parts[0].count(".") == 3:
                addr = parts[0]
                if _looks_like_collector(addr):
                    peers.append({"address": addr, "name": parts[-1], "via": "neigh"})
    return peers


# --------------------------------------------------------------------------- #
# DNS SRV layer
# --------------------------------------------------------------------------- #
def _build_srv_query(service: str) -> bytes:
    header = struct.pack("!HHHHHH", 0x1234, 0x0100, 1, 0, 0, 0)
    qname = _encode_dns_name(service)
    return header + qname + struct.pack("!HH", 33, 1)


def _parse_srv_response(data: bytes, service: str) -> list[dict]:
    if len(data) < 12:
        return []
    _qid, _flags, qdcount, ancount, _ns, _ar = struct.unpack("!HHHHHH", data[:12])
    offset = 12
    for _ in range(qdcount):
        _name, offset = _decode_dns_name(data, offset)
        offset += 4
    out: list[dict] = []
    for _ in range(ancount):
        name, offset = _decode_dns_name(data, offset)
        if offset + 10 > len(data):
            break
        rtype, _rclass, _ttl, rdlength = struct.unpack("!HHIH", data[offset:offset + 10])
        offset += 10
        rdata = data[offset:offset + rdlength]
        offset += rdlength
        if rtype == 33 and rdlength >= 6:
            _prio, _weight, port = struct.unpack("!HHH", rdata[:6])
            target, _ = _decode_dns_name(rdata, 6)
            out.append({"host": target, "port": port})
    return out


def srv_lookup(service: str = "_telemetry-bridge._tcp") -> list[dict]:
    results: list[dict] = []
    try:
        query = _build_srv_query(service)
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.settimeout(3.0)
        sock.sendto(query, ("8.8.8.8", 53))
        data, _ = sock.recvfrom(4096)
        sock.close()
        results = _parse_srv_response(data, service)
    except (OSError, ValueError):
        pass
    return results


# --------------------------------------------------------------------------- #
# Unified discovery (queror side)
# --------------------------------------------------------------------------- #
def discover_collector(secret: str = "", node_id: str = "",
                       timeout: float = 3.0) -> Optional[dict]:
    """Find a collector using all four layers, in order, with fallback."""
    if LAYER_MDNS:
        records = MdnsQueror(timeout=timeout).query()
        for rec in records:
            if rec.get("type") == 33 and rec.get("target") and rec.get("port"):
                target = rec["target"].rstrip(".")
                return {"origin": f"http://{target}:{rec['port']}",
                        "via": "mdns", "node_id": node_id}
    if LAYER_BEACON and secret:
        bodies = BeaconQueror(secret, timeout=timeout).listen()
        for body in bodies:
            origin = body.get("origin")
            if origin:
                return {"origin": origin, "via": "beacon",
                        "node_id": body.get("node_id", node_id)}
    if LAYER_INCUS:
        candidates = [p.get("address") for p in incus_bridge_peers()
                      if p.get("address")]
        if candidates:
            # Prefer the candidate whose /api/health actually answers with a
            # collector payload: a non-collector container can listen on the
            # same port (and `incus list` order is alphabetical, so e.g. an
            # "ai-dev" container can precede the real collector). Fall back to
            # the first TCP-reachable candidate, then to the first candidate,
            # so discovery still returns something when nothing answers.
            addr = next((a for a in candidates
                         if _health_ok(a, 8543, 1.0)), None)
            if addr is None:
                addr = next((a for a in candidates
                             if _tcp_reachable(a, 8543, 1.0)), candidates[0])
            return {"origin": f"http://{addr}:8543", "via": "incus",
                    "node_id": node_id}
    if LAYER_SRV:
        for rec in srv_lookup():
            host, port = rec.get("host"), rec.get("port")
            if host and port:
                return {"origin": f"http://{host}:{port}", "via": "srv",
                        "node_id": node_id}
    return None


def main() -> int:
    """CLI: `python3 wp-discovery.py [--secret S] [--timeout T]` prints what it found."""
    import argparse
    parser = argparse.ArgumentParser(description="Workstation Pulse bridge discovery")
    parser.add_argument("--secret", default=DISCOVERY_SECRET,
                        help="shared WP_DISCOVERY_SECRET (env or flag)")
    parser.add_argument("--node-id", default="", help="node id to report")
    parser.add_argument("--timeout", type=float, default=3.0)
    args = parser.parse_args()
    found = discover_collector(args.secret, args.node_id, args.timeout)
    if found:
        print(json.dumps(found))
        return 0
    print("no collector found via any discovery layer", file=__import__("sys").stderr)
    return 1


if __name__ == "__main__":
    raise SystemExit(main())
