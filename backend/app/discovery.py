"""Zero-config network auto-discovery for the Workstation Pulse collector.

The collector and the host agents / host bridge find each other with NO static
IPs, ports or hostnames. Four independent layers, tried in order of likelihood,
each with automatic fallback to the next:

  a. mDNS / DNS-SD  — advertise and look up ``_telemetry-bridge._tcp.local`` on
     the link-local multicast group 224.0.0.253:5353. A minimal responder/queror
     is implemented in pure stdlib (socket + struct); no third-party deps.
  b. UDP beacon     — a link-local broadcast/multicast beacon carrying a
     cryptographic enrollment handshake (HMAC-SHA256 over a challenge nonce,
     stdlib secrets/hashlib/hmac). This is the zero-touch path: an agent that
     hears the beacon enrolls itself with the shared enrollment secret.
  c. Incus bridge   — inspect the Incus management bridge / neighbor table
     (``incus`` CLI, ``ip``/``/proc`` via subprocess) to find a collector that
     sits on the host<->container bridge link.
  d. DNS SRV        — optional ``_telemetry-bridge._tcp`` SRV lookup for routed
     multi-hop networks where multicast does not cross a router.

The collector runs layers (a)+(b) as a *responder*: it advertises its own origin
and answers enrollment challenges. The host agent / bridge runs the *queror*
side: it discovers the collector and enrolls. Both sides share the same wire
format (see ``WP_DISCOVERY_PROTOCOL`` below) so the two stdlib-only files
(``backend/app/discovery.py`` and ``deploy/host-bridge/wp-discovery.py``) stay in
sync.

Stdlib only (Python 3.9+), like the host agent and the host bridge: the collector
must not gain a dependency just to discover its peers.
"""
from __future__ import annotations

import hashlib
import hmac
import ipaddress
import json
import os
import secrets
import socket
import struct
import subprocess
import threading
import time
from typing import Callable, Optional

# --------------------------------------------------------------------------- #
# Protocol constants (shared with deploy/host-bridge/wp-discovery.py)
# --------------------------------------------------------------------------- #
PROTOCOL_VERSION = 1
SERVICE_NAME = "_telemetry-bridge._tcp.local"
MDNS_GROUP = "224.0.0.253"
MDNS_PORT = 5353
BEACON_GROUP = "239.192.41.1"          # admin-scoped link-local multicast
BEACON_PORT = int(os.environ.get("WP_DISCOVERY_BEACON_PORT", "4370"))
BEACON_BROADCAST = os.environ.get("WP_DISCOVERY_BEACON_BROADCAST", "1") == "1"
# The enrollment secret. Both sides read the same WP_DISCOVERY_SECRET; when it is
# unset a per-run random secret is generated and the two sides cannot talk (the
# operator must set it, or use the enrollment-token path instead).
DISCOVERY_SECRET = os.environ.get("WP_DISCOVERY_SECRET", "")
# How long a discovered peer is trusted before it must be re-confirmed.
PEER_TTL_SECONDS = float(os.environ.get("WP_DISCOVERY_PEER_TTL", "120"))
# mDNS query interval (seconds) for the responder to re-announce.
ANNOUNCE_INTERVAL = float(os.environ.get("WP_DISCOVERY_ANNOUNCE_SECONDS", "30"))

# Discovery layer enable flags (all on by default; set WP_DISCOVERY_<LAYER>=0 to
# disable one). The collector always runs mDNS+beacon; the agent/bridge runs all
# four queror layers with fallback.
LAYER_MDNS = os.environ.get("WP_DISCOVERY_MDNS", "1") == "1"
LAYER_BEACON = os.environ.get("WP_DISCOVERY_BEACON", "1") == "1"
LAYER_INCUS = os.environ.get("WP_DISCOVERY_INCUS", "1") == "1"
LAYER_SRV = os.environ.get("WP_DISCOVERY_SRV", "1") == "1"


# --------------------------------------------------------------------------- #
# Enrollment handshake (cryptographic, stdlib secrets/hashlib/hmac)
# --------------------------------------------------------------------------- #
def enrollment_challenge(secret: str, nonce: str) -> str:
    """HMAC-SHA256(secret, nonce) hex — the proof a peer holds the secret."""
    return hmac.new(secret.encode(), nonce.encode(), hashlib.sha256).hexdigest()


def new_nonce() -> str:
    return secrets.token_hex(16)


def verify_enrollment(secret: str, nonce: str, proof: str) -> bool:
    """Constant-time check that `proof` is the HMAC of `nonce` under `secret`."""
    if not secret or not proof:
        return False
    return hmac.compare_digest(enrollment_challenge(secret, nonce), proof)


# --------------------------------------------------------------------------- #
# Minimal mDNS / DNS-SD (RFC 6762 subset): responder + queror, pure stdlib.
# --------------------------------------------------------------------------- #
def _encode_dns_name(name: str) -> bytes:
    """DNS wire encoding: length-prefixed labels, terminated by a zero label."""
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
    """Decode a DNS name, following 0xC0 compression pointers. Returns (name, new_offset)."""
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
    """A standard mDNS query for PTR <service> (QTYPE=12, QCLASS=1)."""
    header = struct.pack("!HHHHHH", query_id, 0x0000, 1, 0, 0, 0)
    question = _encode_dns_name(service) + struct.pack("!HH", 12, 1)  # PTR, IN
    return header + question


def _build_mdns_response(service: str, instance: str, port: int,
                         query_id: int = 0, txt: bytes | str = b"") -> bytes:
    """An mDNS response: one PTR answer + one SRV + one A (loopback) + TXT.

    The SRV record carries the real target hostname and port; the A record is a
    placeholder (the queror resolves the target separately). TXT carries the
    discovery metadata (protocol version, origin hint). `txt` may be a str (which
    is encoded to UTF-8) or raw bytes.
    """
    if isinstance(txt, str):
        txt = txt.encode("utf-8")
    answers = b""
    # PTR: <service> -> <instance>
    ptr_rdata = _encode_dns_name(instance)
    answers += _encode_dns_name(service) + struct.pack("!HHIH", 12, 1, 300, len(ptr_rdata)) + ptr_rdata
    # SRV: <instance> -> target.host port (RFC 2782: priority, weight, port, target)
    target = _encode_dns_name(socket.gethostname() + ".local")
    srv_rdata = struct.pack("!HHH", 0, 0, port) + target
    answers += _encode_dns_name(instance) + struct.pack("!HHIH", 33, 1, 300, len(srv_rdata)) + srv_rdata
    # TXT: discovery metadata
    if txt:
        answers += _encode_dns_name(instance) + struct.pack("!HHIH", 16, 1, 300, len(txt)) + txt
    # A response carries no questions; the answer section holds PTR + SRV + TXT
    # (TXT only when present). Counts are computed so the parser reads them all.
    answer_count = 2 + (1 if txt else 0)
    header = struct.pack("!HHHHHH", query_id, 0x8400, 0, answer_count, 0, 0)
    return header + answers


def _parse_mdns_response(data: bytes) -> list[dict]:
    """Parse an mDNS response into a list of {type, name, port, target, txt} records."""
    if len(data) < 12:
        return []
    _qid, _flags, qdcount, ancount, _nscount, _arcount = struct.unpack("!HHHHHH", data[:12])
    offset = 12
    for _ in range(qdcount):
        _name, offset = _decode_dns_name(data, offset)
        offset += 4  # qtype + qclass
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
        if rtype == 33 and rdlength >= 6:  # SRV
            priority, weight, port = struct.unpack("!HHH", rdata[:6])
            target, _ = _decode_dns_name(rdata, 6)
            rec["port"] = port
            rec["target"] = target
        elif rtype == 16:  # TXT
            rec["txt"] = rdata
        elif rtype == 1:  # A
            if rdlength == 4:
                rec["address"] = socket.inet_ntoa(rdata)
        records.append(rec)
    return records


class MdnsResponder:
    """Advertise SERVICE_NAME on the mDNS group and answer queries (collector side).

    Binds 0.0.0.0:MDNS_PORT with SO_REUSEADDR, joins the multicast group on every
    non-loopback interface, and re-announces on a timer so late joiners hear it.
    """

    def __init__(self, service: str = SERVICE_NAME, port: int = 8543,
                 instance: str = "", txt: bytes = b""):
        self.service = service
        self.port = port
        self.instance = instance or f"workstation-pulse.{socket.gethostname()}"
        self.txt = txt
        self._sock: Optional[socket.socket] = None
        self._stop = threading.Event()
        self._thread: Optional[threading.Thread] = None

    def _make_socket(self) -> socket.socket:
        sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            sock.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 2)
        except OSError:
            pass
        sock.bind(("0.0.0.0", MDNS_PORT))
        # Join the group on every interface that has a usable IPv4 address.
        for iface in _local_ipv4_interfaces():
            try:
                mreq = struct.pack("4sl", socket.inet_aton(MDNS_GROUP),
                                   socket.inet_aton(iface))
                sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, mreq)
            except OSError:
                continue
        return sock

    def start(self) -> None:
        try:
            self._sock = self._make_socket()
        except OSError:
            # mDNS unavailable (no multicast, port taken): the beacon/SRV layers
            # still work, so this is not fatal.
            self._sock = None
            return
        self._thread = threading.Thread(target=self._loop, daemon=True,
                                        name="wp-mdns-responder")
        self._thread.start()

    def _announce(self) -> None:
        if not self._sock:
            return
        payload = _build_mdns_response(self.service, self.instance, self.port,
                                       txt=self.txt)
        for iface in _local_ipv4_interfaces():
            try:
                self._sock.sendto(payload, (MDNS_GROUP, MDNS_PORT))
            except OSError:
                continue

    def _loop(self) -> None:
        assert self._sock is not None
        self._sock.settimeout(1.0)
        last_announce = 0.0
        while not self._stop.is_set():
            try:
                data, addr = self._sock.recvfrom(2048)
            except socket.timeout:
                if time.time() - last_announce >= ANNOUNCE_INTERVAL:
                    self._announce()
                    last_announce = time.time()
                continue
            except OSError:
                break
            # Answer any query for our service.
            if len(data) >= 12:
                qdcount = struct.unpack("!H", data[4:6])[0]
                if qdcount >= 1:
                    name, _ = _decode_dns_name(data, 12)
                    if name.lower().rstrip(".") == self.service.lower().rstrip("."):
                        try:
                            self._sock.sendto(
                                _build_mdns_response(self.service, self.instance,
                                                     self.port, txt=self.txt),
                                addr)
                        except OSError:
                            pass

    def stop(self) -> None:
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=2)
        if self._sock:
            try:
                self._sock.close()
            except OSError:
                pass


class MdnsQueror:
    """Look up SERVICE_NAME on the mDNS group (agent/bridge side)."""

    def __init__(self, service: str = SERVICE_NAME, timeout: float = 3.0):
        self.service = service
        self.timeout = timeout

    def query(self) -> list[dict]:
        """Send one query and collect responses until the timeout. Returns records."""
        results: list[dict] = []
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            sock.settimeout(self.timeout)
            # Bind an ephemeral port and send the query to the multicast group.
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
# UDP beacon layer (link-local broadcast/multicast + HMAC enrollment)
# --------------------------------------------------------------------------- #
def _beacon_payload(kind: str, secret: str, **fields) -> bytes:
    """A beacon frame: JSON body, HMAC-signed with the shared secret."""
    body = {"v": PROTOCOL_VERSION, "kind": kind, "ts": time.time(), **fields}
    raw = json.dumps(body, sort_keys=True).encode()
    sig = hmac.new(secret.encode(), raw, hashlib.sha256).hexdigest() if secret else ""
    return json.dumps({"body": body, "sig": sig}).encode()


def _beacon_valid(data: bytes, secret: str) -> Optional[dict]:
    """Verify a beacon frame's signature and return its body, or None."""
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


class BeaconResponder:
    """Advertise the collector over the beacon group and answer enrollment challenges."""

    def __init__(self, secret: str, origin: str, node_id: str = "",
                 on_enroll: Optional[Callable[[dict], None]] = None):
        self.secret = secret
        self.origin = origin
        self.node_id = node_id
        self.on_enroll = on_enroll
        self._sock: Optional[socket.socket] = None
        self._stop = threading.Event()
        self._thread: Optional[threading.Thread] = None

    def start(self) -> None:
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            sock.setsockopt(socket.IPPROTO_IP, socket.IP_MULTICAST_TTL, 2)
            sock.bind(("", BEACON_PORT))
            for iface in _local_ipv4_interfaces():
                try:
                    mreq = struct.pack("4sl", socket.inet_aton(BEACON_GROUP),
                                       socket.inet_aton(iface))
                    sock.setsockopt(socket.IPPROTO_IP, socket.IP_ADD_MEMBERSHIP, mreq)
                except OSError:
                    continue
            self._sock = sock
        except OSError:
            self._sock = None
            return
        self._thread = threading.Thread(target=self._loop, daemon=True,
                                        name="wp-beacon-responder")
        self._thread.start()

    def _announce(self) -> None:
        if not self._sock:
            return
        payload = _beacon_payload("announce", self.secret,
                                  origin=self.origin, node_id=self.node_id,
                                  service=SERVICE_NAME)
        targets = [(BEACON_GROUP, BEACON_PORT)]
        if BEACON_BROADCAST:
            targets.append(("255.255.255.255", BEACON_PORT))
        for target in targets:
            try:
                self._sock.sendto(payload, target)
            except OSError:
                continue

    def _loop(self) -> None:
        assert self._sock is not None
        self._sock.settimeout(1.0)
        last = 0.0
        while not self._stop.is_set():
            try:
                data, addr = self._sock.recvfrom(4096)
            except socket.timeout:
                if time.time() - last >= ANNOUNCE_INTERVAL:
                    self._announce()
                    last = time.time()
                continue
            except OSError:
                break
            body = _beacon_valid(data, self.secret)
            if not body:
                continue
            kind = body.get("kind")
            if kind == "enroll":
                # A peer proving it holds the secret; acknowledge and let it enroll.
                nonce = body.get("nonce", "")
                proof = body.get("proof", "")
                if verify_enrollment(self.secret, nonce, proof):
                    if self.on_enroll:
                        self.on_enroll({"origin": self.origin, "node_id": self.node_id,
                                        "via": "beacon", "addr": addr[0]})
                    try:
                        self._sock.sendto(_beacon_payload(
                            "enroll-ack", self.secret, nonce=nonce,
                            origin=self.origin), addr)
                    except OSError:
                        pass
            elif kind == "query":
                try:
                    self._sock.sendto(_beacon_payload(
                        "announce", self.secret, origin=self.origin,
                        node_id=self.node_id, service=SERVICE_NAME), addr)
                except OSError:
                    pass

    def stop(self) -> None:
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=2)
        if self._sock:
            try:
                self._sock.close()
            except OSError:
                pass


class BeaconQueror:
    """Listen for collector beacons and (optionally) send an enrollment challenge."""

    def __init__(self, secret: str, timeout: float = 3.0):
        self.secret = secret
        self.timeout = timeout

    def listen(self) -> list[dict]:
        """Collect announce frames until the timeout. Returns verified bodies."""
        results: list[dict] = []
        try:
            sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
            sock.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            sock.settimeout(self.timeout)
            sock.bind(("", 0))
            for iface in _local_ipv4_interfaces():
                try:
                    mreq = struct.pack("4sl", socket.inet_aton(BEACON_GROUP),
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
        """Send an enrollment challenge to a discovered collector origin."""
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
# Incus bridge / neighbor inspection layer
# --------------------------------------------------------------------------- #
def _run(cmd: list[str], timeout: float = 4.0) -> str:
    try:
        proc = subprocess.run(cmd, capture_output=True, timeout=timeout, check=False)
        return proc.stdout.decode("utf-8", "replace")
    except (OSError, subprocess.TimeoutExpired):
        return ""


def _local_ipv4_interfaces() -> list[str]:
    """IPv4 addresses of up interfaces, excluding loopback."""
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


def incus_bridge_peers() -> list[dict]:
    """Inspect the Incus management bridge / neighbor table for collector peers.

    Returns a list of {address, name, via} for Incus instances whose addresses
    look like a collector (the bridge link between host and container). Uses the
    `incus` CLI when present, else falls back to the kernel neighbor table.
    """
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
                        for entry in (info.get("addresses") or []):
                            addr = entry.get("address", "")
                            if _looks_like_collector(addr):
                                peers.append({"address": addr, "name": name,
                                              "via": "incus"})
            except (ValueError, KeyError, TypeError):
                pass
    # Fallback: the kernel neighbor table (ip neigh) for bridge-link hosts.
    if not peers:
        out = _run(["ip", "-4", "neigh"])
        for line in out.splitlines():
            parts = line.split()
            if len(parts) >= 5 and parts[0].count(".") == 3:
                addr = parts[0]
                if _looks_like_collector(addr):
                    peers.append({"address": addr, "name": parts[-1], "via": "neigh"})
    return peers


def _looks_like_collector(addr: str) -> bool:
    """Heuristic: a private/bridge/loopback address that could host the collector.

    Loopback counts: the collector binds 127.0.0.1 by default, so a beacon or
    mDNS record pointing at loopback is a valid local collector hint.
    """
    try:
        ip = ipaddress.ip_address(addr)
    except ValueError:
        return False
    return ip.is_private or ip.is_loopback


# --------------------------------------------------------------------------- #
# DNS SRV layer (optional, for routed multi-hop networks)
# --------------------------------------------------------------------------- #
def srv_lookup(service: str = "_telemetry-bridge._tcp") -> list[dict]:
    """Look up an SRV record for the service. Returns [{host, port, priority}]."""
    results: list[dict] = []
    try:
        _, records, _ = socket.getaddrinfo(service, None, socket.AF_INET,
                                           socket.SOCK_STREAM)
        # getaddrinfo does not resolve SRV; use a direct DNS query instead.
        pass
    except socket.gaierror:
        pass
    # Direct SRV query via the resolver (stdlib, no deps): build the query and
    # parse the answer. Falls back to nothing when no resolver is reachable.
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


def _build_srv_query(service: str) -> bytes:
    header = struct.pack("!HHHHHH", 0x1234, 0x0100, 1, 0, 0, 0)
    qname = _encode_dns_name(service)
    return header + qname + struct.pack("!HH", 33, 1)  # SRV, IN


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


# --------------------------------------------------------------------------- #
# Unified discovery entry point (used by the agent / bridge queror side)
# --------------------------------------------------------------------------- #
def discover_collector(secret: str = "", node_id: str = "",
                       timeout: float = 3.0) -> Optional[dict]:
    """Find a collector using all four layers, in order, with fallback.

    Returns {origin, via, node_id} for the first collector found, or None. The
    layers are tried mDNS -> beacon -> incus -> SRV; the first hit wins. When
    `secret` is empty the cryptographic layers cannot authenticate, so only the
    non-authenticated layers (mDNS target, incus, SRV) are used.
    """
    # (a) mDNS
    if LAYER_MDNS:
        records = MdnsQueror(timeout=timeout).query()
        for rec in records:
            if rec.get("type") == 33 and rec.get("target") and rec.get("port"):
                target = rec["target"].rstrip(".")
                return {"origin": f"http://{target}:{rec['port']}",
                        "via": "mdns", "node_id": node_id}
    # (b) beacon
    if LAYER_BEACON and secret:
        bodies = BeaconQueror(secret, timeout=timeout).listen()
        for body in bodies:
            origin = body.get("origin")
            if origin:
                return {"origin": origin, "via": "beacon",
                        "node_id": body.get("node_id", node_id)}
    # (c) incus bridge / neighbor
    if LAYER_INCUS:
        for peer in incus_bridge_peers():
            addr = peer.get("address")
            if addr:
                return {"origin": f"http://{addr}:8543", "via": "incus",
                        "node_id": node_id}
    # (d) DNS SRV
    if LAYER_SRV:
        for rec in srv_lookup():
            host, port = rec.get("host"), rec.get("port")
            if host and port:
                return {"origin": f"http://{host}:{port}", "via": "srv",
                        "node_id": node_id}
    return None
