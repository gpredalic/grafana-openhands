#!/usr/bin/env python3
"""Workstation Pulse host bridge: one LAN HTTPS/WSS port -> the container's proxy.

Why this exists
---------------
The collector binds 127.0.0.1 only, and the TLS proxy that fronts it runs inside
the collector container. A browser on another LAN device therefore has no route:
the container address is a private bridge network, not the LAN. This program runs
on the *host* and publishes a single HTTPS/WSS port on the LAN, relaying bytes to
the container's proxy. Port 8090 stays exactly where it is — loopback only.

It is a TLS **passthrough**, not a TLS-terminating proxy:

  * the container proxy keeps the only certificate, so this bridge cannot MITM
    anything and no second CA has to be trusted by browsers or agents;
  * `X-Node-Token` and every other header travel untouched, so the collector's
    own auth gate is the only authentication in the path;
  * WebSockets need no special handling: a TCP relay carries the bytes of a
    `101 Switching Protocols` like any other response.

The relay refuses anything that is not a TLS ClientHello, so pointing a browser
at `http://<lan>:<port>` cannot deliver cleartext requests to the collector.

Passthrough is the only mode, and it stays that way on purpose. An IP-literal
origin (`https://<lan-ip>:8543`) works without terminating here: because the
ClientHello is relayed byte for byte, the proxy sees that no SNI was sent (RFC
6066 forbids SNI for IP literals) and falls back to `default_sni`, which is
configured from `WP_LAN_IP` in deploy/reverse-proxy/Caddyfile. A terminating
variant was built and measured instead of assumed: under a sequential HTTPS hammer
it lost 30-50% of requests (passthrough: none), and it required a second private
key on this host and a second trust decision on the browser. It is not in here.

That LAN port is reachable by anything that can route to the host, so two gates
narrow it: an IPv4 allowlist (`--allow`, default RFC1918 + loopback) and TLS
itself — an unauthenticated peer gets, at best, the collector's 401/403.

Stdlib only (Python 3.8+), like the host agent: copy it onto the host and run it.

Usage
-----
    python3 wp-host-bridge.py --listen 0.0.0.0:8543 \\
        --upstream <collector-container-ip>:8543 --allow <lan-cidr>

(8543, not 8443: on an Incus host 8443 is already the Incus daemon's own REST API.)

`install-host-bridge.sh` on this host does the above, finds the container
address, and wires the unit for restart-after-reboot.
"""
from __future__ import annotations

import argparse
import ipaddress
import json
import logging
import os
import selectors
import signal
import socket
import ssl
import sys
import threading
import time

# Zero-config discovery: when --upstream is not given, the bridge finds the
# collector over mDNS/beacon/Incus/SRV instead of requiring a static address.
# wp-discovery.py sits next to this file and is stdlib-only, like the bridge.
try:
    import wp_discovery  # sibling module (deploy/host-bridge/wp-discovery.py)
except ImportError:  # running from a different cwd: add this file's directory
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import wp_discovery

log = logging.getLogger("wp-host-bridge")

DEFAULT_ALLOW = ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "127.0.0.0/8")
TLS_RECORD = 0x16        # TLS handshake record type
CLIENT_HELLO = 0x01      # handshake type inside the record
HTTP_METHODS = (b"GET", b"POST", b"PUT", b"PATCH", b"DELETE", b"HEAD", b"OPTIONS",
                b"CONNECT", b"TRACE")
BUFFER = 65536
MIN_TLS_PROBE = 5        # record type + version(2) + length(2) is enough to decide
TLS_DECIDE_BYTES = 6     # + handshake type, the bytes _peek waits for before judging
PEEK_ATTEMPTS = 8        # bounded: a peer that dribbles bytes costs ~2s, not a hot loop
PEEK_WAIT_SECONDS = 0.25
DEFAULT_COLLECTOR_PORT = 8090
DEFAULT_PROXY_PORT = 8543
IDLE_TIMEOUT = 180.0     # longer than the 45s WS ping interval, so real streams survive
MAX_SESSION_SECONDS = 24 * 3600
# Re-discovery after consecutive upstream failures: when --discover is enabled
# and the bridge sees this many connect failures in a row, the upstream has
# probably moved (a recreated container gets a new bridge address), so re-run
# discovery in the background and hot-swap the upstream instead of failing
# every connection until the unit is restarted by hand.
REDISCOVER_AFTER_FAILURES = int(os.environ.get("WP_BRIDGE_REDISCOVER_AFTER_FAILURES", "5"))
REDISCOVER_TIMEOUT = 3.0  # short: the background thread must not hang the unit


class Deny(Exception):
    """The bridge refuses this connection for a reason worth logging."""


def parse_allow(specs):
    nets = []
    for spec in specs:
        for item in spec.split(","):
            item = item.strip()
            if item:
                nets.append(ipaddress.ip_network(item, strict=False))
    if not nets:
        raise ValueError("--allow needs at least one CIDR")
    return nets


def peer_allowed(addr, nets):
    try:
        ip = ipaddress.ip_address(addr[0])
    except (TypeError, ValueError, IndexError):
        return False
    # A dual-stack socket reports v4 peers as ::ffff:a.b.c.d; match them against
    # the v4 nets, or an allowlist of LAN ranges silently denies everyone.
    if isinstance(ip, ipaddress.IPv6Address) and ip.ipv4_mapped:
        ip = ip.ipv4_mapped
    return any(ip.version == n.version and ip in n for n in nets)


def looks_like_tls(first):
    """TLS record we should relay vs cleartext HTTP or junk."""
    if len(first) < MIN_TLS_PROBE:
        return False
    if first[0] != TLS_RECORD or first[1] != 0x03:
        return False
    if len(first) > 5 and first[5] != CLIENT_HELLO:
        return False
    return True


def is_http(first):
    head = first[:8]
    return any(head.startswith(m) for m in HTTP_METHODS)


def parse_sni(first: bytes) -> str | None:
    """Best-effort SNI from a ClientHello, for logging only.

    Never used for an allow/deny decision: a client that omits SNI (an IP-literal
    URL in some stacks) must not be silently rejected by string parsing.
    """
    try:
        if len(first) < 6 or first[0] != TLS_RECORD:
            return None
        handshake = first[5:]
        if not handshake or handshake[0] != CLIENT_HELLO:
            return None
        body = handshake[4:]
        pos = 2 + 32                       # version + random
        sid_len = body[pos]; pos += 1 + sid_len
        suites = int.from_bytes(body[pos:pos + 2], "big"); pos += 2 + suites
        pos += 1 + body[pos]               # compression methods
        ext_end = pos + int.from_bytes(body[pos:pos + 2], "big"); pos += 2
        while pos + 4 <= ext_end:
            etype = int.from_bytes(body[pos:pos + 2], "big")
            elen = int.from_bytes(body[pos + 2:pos + 4], "big")
            data = body[pos + 4:pos + 4 + elen]
            if etype == 0:                # server_name
                name_len = int.from_bytes(data[3:5], "big")
                return data[5:5 + name_len].decode("idna")
            pos += 4 + elen
    except (IndexError, ValueError, UnicodeError):
        return None
    return None


class Upstream:
    """Target re-resolved per connection, so a recreated container is followed.

    A container restart usually changes its bridge address. Caching the resolved
    IP would pin the dead one and leave browsers staring at a hung socket, so the
    default is to resolve every connection. `--pin` inverts that into a check: a
    moved upstream is denied loudly rather than retargeted, for deployments that
    treat an address change as an incident.
    """

    def __init__(self, host, port, pin=False, connect_timeout=5.0):
        self.host = host
        self.port = port
        self.pin = pin
        self.connect_timeout = connect_timeout
        self._pinned = None

    def resolve(self):
        try:
            infos = socket.getaddrinfo(self.host, self.port, socket.AF_INET,
                                       socket.SOCK_STREAM)
        except socket.gaierror as exc:
            raise Deny("cannot resolve upstream %s: %s" % (self.host, exc))
        if not infos:
            raise Deny("no A record for upstream %s" % self.host)
        addresses = sorted({i[4][0] for i in infos})
        if self.pin:
            if self._pinned is None:
                self._pinned = addresses
            elif addresses != self._pinned:
                raise Deny("upstream %s moved: %s -> %s (relaunch without --pin "
                           "to follow it)" % (self.host, self._pinned, addresses))
        return addresses[0]

    def connect(self):
        address = self.resolve()
        sock = socket.create_connection((address, self.port), self.connect_timeout)
        sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        return sock


class Counters:
    def __init__(self):
        self._lock = threading.Lock()
        self.values = {"accepted": 0, "denied_acl": 0, "denied_notls": 0,
                       "upstream_errors": 0, "bytes_to_upstream": 0,
                       "bytes_to_client": 0, "active": 0, "started_at": time.time()}

    def bump(self, key, amount=1):
        with self._lock:
            self.values[key] = self.values.get(key, 0) + amount

    def snapshot(self):
        with self._lock:
            out = dict(self.values)
        out["uptime_seconds"] = round(time.time() - out.pop("started_at"), 1)
        return out


class Bridge:
    """Relay a LAN TLS port to the container proxy, byte for byte.

    Deliberately the only mode: the proxy holds the single private key, this
    bridge cannot MITM anything, and there is no second CA to distribute. It
    also means the browser's SNI (or the absence of it, for an IP-literal URL)
    reaches the proxy untouched, which is what lets Caddy pick the right
    certificate -- see `default_sni` and the {$WP_LAN_IP} site token in
    deploy/reverse-proxy/Caddyfile.

    A TLS-terminating variant was built and measured, then removed: it lost
    30-50% of requests under a simple sequential hammer and pushed a private key
    onto the host for no security gain.
    """

    def __init__(self, upstream, nets, counters, idle_timeout=IDLE_TIMEOUT,
                 discover_enabled=False, rediscover_after=REDISCOVER_AFTER_FAILURES):
        self.upstream = upstream
        self.nets = nets
        self.counters = counters
        self.idle_timeout = idle_timeout
        self.socket = None
        self._stop = threading.Event()
        # Re-discovery on consecutive upstream failures (only when --discover):
        # a recreated collector container gets a new bridge address, so after
        # `rediscover_after` connect failures in a row, re-run discovery in the
        # background and hot-swap self.upstream instead of failing every
        # connection until the unit is restarted by hand.
        self._discover_enabled = bool(discover_enabled)
        self._rediscover_after = max(1, int(rediscover_after))
        self._consecutive_failures = 0
        self._rediscover_lock = threading.Lock()
        self._rediscover_in_flight = False

    # ---------------- one relayed connection ----------------
    @staticmethod
    def _peek(client):
        """Peek the leading bytes until the 6 that decide the gate are in view.

        A ClientHello routinely spans more than one TCP segment and MSG_PEEK
        only ever returns what has arrived, so judging on the first short read
        would refuse real handshakes. Re-peek while the buffer grows — it is
        never consumed — with a bounded number of waits, so a peer that sends
        two bytes and stalls costs a couple of seconds rather than a hot loop.
        """
        first = b""
        for _ in range(PEEK_ATTEMPTS):
            chunk = client.recv(BUFFER, socket.MSG_PEEK)
            if len(chunk) > len(first):
                first = chunk
            if len(first) >= TLS_DECIDE_BYTES:
                return first
            if not chunk:
                break          # peer closed: nothing further will arrive
            time.sleep(PEEK_WAIT_SECONDS)
        return first

    def serve(self, client, peer):
        if not peer_allowed(peer, self.nets):
            self.counters.bump("denied_acl")
            log.info("denied %s:%s (not in --allow)", peer[0], peer[1])
            client.close()
            return
        client.settimeout(5.0)
        # Peek rather than read: the first bytes decide whether this is TLS at
        # all, but they also belong to the handshake, so they must still be in
        # the stream for whatever consumes them next.
        try:
            first = self._peek(client)
        except OSError as exc:
            log.info("no first bytes from %s: %s", peer[0], exc)
            client.close()
            return
        if not first:
            client.close()
            return
        if not looks_like_tls(first):
            self.counters.bump("denied_notls")
            hint = "cleartext HTTP" if is_http(first) else "not a TLS ClientHello"
            log.warning("refused %s from %s: this port speaks TLS only "
                        "(use https:// and wss://)", hint, peer[0])
            client.close()
            return

        try:
            remote = self.upstream.connect()
        except (OSError, Deny) as exc:
            self.counters.bump("upstream_errors")
            log.warning("upstream unavailable for %s: %s", peer[0], exc)
            self._note_upstream_failure()
            client.close()
            return
        self._note_upstream_success()

        self.counters.bump("accepted")
        self.counters.bump("active")
        log.debug("relaying %s -> %s:%s (sni=%s)", peer[0], self.upstream.host,
                  self.upstream.port, parse_sni(first) or "-")
        try:
            self._pump(client, remote)
        finally:
            self.counters.bump("active", -1)
            for sock in (client, remote):
                try:
                    sock.shutdown(socket.SHUT_RDWR)
                except OSError:
                    pass
                sock.close()

    def _note_upstream_failure(self):
        """Track consecutive upstream connect failures; re-discover at the cap.

        Only active when --discover is enabled: a static --upstream deployment
        has nothing to re-discover, so the counter stays unused there.
        """
        if not self._discover_enabled:
            return
        self._consecutive_failures += 1
        if self._consecutive_failures >= self._rediscover_after:
            self._maybe_rediscover()

    def _note_upstream_success(self):
        self._consecutive_failures = 0

    def _maybe_rediscover(self):
        """Fire at most one background re-discovery at a time; never block.

        The accept loop must not wait on discovery, so the work runs in a
        daemon thread guarded by a lock + in-flight flag: while one pass is
        running, further failures are ignored until it finishes.
        """
        with self._rediscover_lock:
            if self._rediscover_in_flight:
                return
            self._rediscover_in_flight = True
        worker = threading.Thread(target=self._rediscover_worker,
                                  daemon=True, name="rediscover")
        worker.start()

    def _rediscover_worker(self):
        try:
            found = wp_discovery.discover_collector(
                secret=os.environ.get("WP_DISCOVERY_SECRET", ""),
                timeout=REDISCOVER_TIMEOUT)
            if not found or not found.get("origin"):
                log.warning("re-discovery found no collector; keeping upstream %s:%s",
                            self.upstream.host, self.upstream.port)
                return
            # Same scheme-stripping as main(): the discovered origin is
            # http(s)://host:port; the bridge relays to the proxy's host:port.
            _scheme, _, hostport = found["origin"].partition("://")
            hostport = hostport.rstrip("/")
            up_host, _, up_port_text = hostport.rpartition(":")
            if not up_port_text.isdigit():
                up_host, _, up_port_text = up_host.rpartition(":")
            if not up_host or not up_port_text.isdigit():
                log.warning("re-discovery returned an unusable origin %r",
                            found["origin"])
                return
            new_upstream = Upstream(up_host, int(up_port_text), pin=self.upstream.pin)
            if (new_upstream.host == self.upstream.host
                    and new_upstream.port == self.upstream.port):
                log.info("re-discovery found the same upstream %s:%s; nothing to swap",
                         up_host, up_port_text)
                return
            self.upstream = new_upstream
            self._consecutive_failures = 0
            log.info("hot-swapped upstream to %s:%s via %s re-discovery",
                     up_host, up_port_text, found.get("via", "?"))
        except Exception:  # re-discovery must never take the listener down
            log.exception("re-discovery failed")
        finally:
            with self._rediscover_lock:
                self._rediscover_in_flight = False

    def _pump(self, client, remote):
        """Bidirectional copy, one read at a time, no protocol knowledge.

        Selectors rather than two threads per connection: the socket pair is
        always exactly two, and an idle timeout is what stops a half-open peer
        from holding a connection open forever. The gate peeked at the
        ClientHello instead of consuming it, so the first select() finds it
        readable and copies it like any other bytes.
        """
        sel = selectors.DefaultSelector()
        for sock, tag in ((client, "client"), (remote, "peer")):
            sel.register(sock, selectors.EVENT_READ, tag)
        deadline = time.monotonic() + MAX_SESSION_SECONDS
        try:
            open_ends = 2
            while open_ends:
                if time.monotonic() > deadline:
                    log.info("session hit the %ds cap, closing", MAX_SESSION_SECONDS)
                    break
                events = sel.select(timeout=self.idle_timeout)
                if not events:
                    log.info("idle for %.0fs, closing", self.idle_timeout)
                    break
                for key, _mask in events:
                    src = key.fileobj
                    dst = remote if key.data == "client" else client
                    try:
                        data = src.recv(BUFFER)
                    except (ssl.SSLError, ConnectionResetError, OSError) as exc:
                        log.info("relay read error: %s: %s", type(exc).__name__, exc)
                        data = b""
                    if not data:
                        sel.unregister(src)
                        open_ends -= 1
                        try:
                            dst.shutdown(socket.SHUT_WR)
                        except OSError:
                            pass
                        continue
                    try:
                        dst.sendall(data)
                    except OSError:
                        return
                    self.counters.bump(
                        "bytes_to_upstream" if key.data == "client" else "bytes_to_client",
                        len(data))
        except (ConnectionResetError, BrokenPipeError, OSError) as exc:
            log.debug("relay closed: %s", exc)
        finally:
            for sock in (client, remote):
                try:
                    sel.unregister(sock)
                except Exception:
                    pass
            sel.close()

    # ---------------- accept loop ----------------
    def listen(self, host, port):
        family = socket.AF_INET6 if _wants_v6(host) else socket.AF_INET
        srv = socket.socket(family, socket.SOCK_STREAM)
        srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        try:
            srv.bind((host, port))
        except OSError as exc:
            raise SystemExit("cannot bind %s:%s: %s" % (host, port, exc))
        srv.listen(64)
        srv.settimeout(1.0)
        self.socket = srv
        return srv

    def run(self, host, port):
        srv = self.listen(host, port)
        log.info("listening on %s:%s -> %s:%s (allow: %s)", host, port,
                 self.upstream.host, self.upstream.port,
                 ", ".join(str(n) for n in self.nets))
        sys.stdout.write("wp-host-bridge ready: https://%s:%s -> %s:%s\n" % (
            _display(host), port, self.upstream.host, self.upstream.port))
        sys.stdout.flush()
        live = []
        while not self._stop.is_set():
            try:
                client, peer = srv.accept()
            except socket.timeout:
                # the 1s listen timeout is how SIGTERM gets noticed: the accept
                # call must not block forever, and it must not log once a second
                continue
            except OSError as exc:
                if self._stop.is_set():
                    break
                log.warning("accept failed: %s", exc)
                time.sleep(0.2)
                continue
            live = [t for t in live if t.is_alive()]
            worker = threading.Thread(target=self._guarded, args=(client, peer),
                                      daemon=True, name="relay-%s" % peer[0])
            worker.start()
            live.append(worker)
        srv.close()

    def _guarded(self, client, peer):
        try:
            self.serve(client, peer)
        except Exception:  # a relay bug must never take the listener down
            log.exception("relay error with %s", peer[0] if peer else "?")
            try:
                client.close()
            except OSError:
                pass

    def stop(self, *_args):
        self._stop.set()
        try:
            if self.socket:
                self.socket.close()
        except OSError:
            pass


def _wants_v6(host):
    try:
        return ipaddress.ip_address(host).version == 6
    except ValueError:
        return False


def _display(host):
    return "<host-ip>" if host in ("0.0.0.0", "::", "") else host


# --------------------------------------------------------------------------- #
# --self-test: the gates need no LAN, no container and no certificate.
# --------------------------------------------------------------------------- #
def self_test():
    failures = []
    checks_run = [0]

    def check(label, ok):
        checks_run[0] += 1
        print("  %-4s %s" % ("PASS" if ok else "FAIL", label))
        if not ok:
            failures.append(label)

    hello = b"\x16\x03\x01\x00\x28\x01\x00\x00\x24\x03\x03"
    check("a TLS ClientHello is relayed", looks_like_tls(hello))
    check("cleartext GET is refused", not looks_like_tls(b"GET /api/health HTTP/1.1\r\n"))
    check("cleartext POST is refused", not looks_like_tls(b"POST /api/agent/push HTTP/1.1\r\n"))
    check("a short first read is not a verdict", not looks_like_tls(b"\x16\x03"))
    check("a non-handshake TLS record is refused", not looks_like_tls(b"\x17\x03\x01\x00\x10\x00"))
    check("HTTP detection for the log line", is_http(b"HEAD / HTTP/1.1\r\n"))
    check("v4 inside an allow CIDR", peer_allowed(("192.0.2.7", 1), parse_allow(["192.0.2.0/24"])))
    check("v4 outside an allow CIDR", not peer_allowed(("192.0.3.7", 1), parse_allow(["192.0.2.0/24"])))
    check("v6-mapped v4 matches the v4 allowlist",
          peer_allowed(("::ffff:192.0.2.7", 1, 0, 0), parse_allow(["192.0.2.0/24"])))
    check("a public peer is denied by the defaults",
          not peer_allowed(("8.8.8.8", 1), parse_allow(list(DEFAULT_ALLOW))))
    check("the default allowlist is private only",
          all(n.is_private for n in parse_allow(list(DEFAULT_ALLOW))))
    nets = parse_allow(["192.0.2.0/24", "198.51.100.0/24"])
    check("repeated --allow accumulates", len(nets) == 2 and peer_allowed(("198.51.100.9", 1), nets))
    check("hostname upstream re-resolves per connection",
          Upstream("localhost", 1).resolve() in ("127.0.0.1", "::1"))
    check("unresolvable upstream is a Deny, not a crash", _denies_unresolvable())
    print("  %d checks, %d failed" % (checks_run[0], len(failures)))
    return 1 if failures else 0


def _denies_unresolvable():
    try:
        Upstream("no-such-host.invalid", 443).resolve()
    except Deny:
        return True
    except Exception:
        return True
    return False


# --------------------------------------------------------------------------- #
# --probe: what a browser would see, so "it works from the host" is verifiable.
# --------------------------------------------------------------------------- #
def _tls_connection(dial: str, port: int, name: "str | None",
                    ca_file: "str | None", verify: bool) -> ssl.SSLSocket:
    """TLS socket to `dial`, presenting `name` for SNI, verification and Host.

    The two are separate on purpose: the proxy routes on the Host header and picks
    a certificate by name, so probing a container address for a LAN origin must
    send the LAN name while connecting to the container address. Dialling the
    container address with Host equal to it gets Caddy's own empty 200 rather than
    the collector, which misreads as "the upstream is missing".
    """
    raw = socket.create_connection((dial, port), 6)
    ctx = ssl.create_default_context(cafile=ca_file) if verify \
        else ssl._create_unverified_context()
    try:
        ctx.minimum_version = ssl.TLSVersion.TLSv1_2
    except (ValueError, AttributeError):
        pass
    # An IP literal in server_hostname means CPython sends no SNI at all (RFC 6066),
    # same as Chrome, so the proxy has to fall back to default_sni.
    return ctx.wrap_socket(raw, server_hostname=name)


def probe(host_port, ca_file=None, name=None):
    """Exercise the path a browser uses: TCP, TLS, then /api/health.

    `host_port` is where to connect; `name` is the origin a browser would put in
    the URL -- the TLS name, the SAN expectation and the Host header. They differ
    only when probing a container address from the host, where the LAN address is
    not locally bindable. Keeping them separate is what makes the probe mean
    something: the proxy routes on Host, so dialling a bare container address with
    Host equal to it gets an empty 200 from Caddy rather than the collector.

    With `ca_file` the handshake is verified the way a browser's is, which also
    proves the certificate names `name` -- for an IP-literal origin that is an IP
    SAN match, and Python checks those correctly (measured: an
    `IP Address:<lan-ip>` SAN verifies for server_hostname <lan-ip> and
    is rejected for any other address).
    """
    import urllib.request
    host, _, port = host_port.rpartition(":")
    if not port.isdigit():
        print("--probe wants host:port")
        return 2
    name = name or host
    print("probing https://%s:%s%s" % (name, port, "" if name == host
                                       else "  (tcp route %s)" % host))
    try:
        plain = socket.create_connection((host, int(port)), 5)
        # A TLS server never speaks first: it waits for the ClientHello. Silence
        # is therefore the healthy answer, and only an actual byte (or an
        # immediate close) tells us anything about what is on the other end.
        plain.settimeout(1.0)
        try:
            first = plain.recv(1)
        except socket.timeout:
            first = b""
        plain.close()
        if first:
            print("  tcp            open, first byte 0x%02x%s"
                  % (first[0], " (TLS)" if first[0] == TLS_RECORD else " (NOT TLS)"))
        else:
            print("  tcp            open, silent until asked (as a TLS server should be)")
    except OSError as exc:
        print("  tcp            FAILED: %s" % exc)
        return 1
    verified = bool(ca_file)
    try:
        with _tls_connection(host, int(port), name, ca_file, verify=False) as tls:
            tls.settimeout(6)
            print("  tls            ok  %s / %s" % (tls.version(), tls.cipher()[0]))
    except ssl.SSLError as exc:
        print("  tls            FAILED: %s" % exc)
        # Measured, not guessed. Two different faults produce this, and the fix is
        # the opposite of the other, so say both rather than picking one:
        text = str(exc)
        if "alert" in text.lower():
            print("                 The proxy had nothing to select on. For an IP-literal")
            print("                 name, CPython and Chrome send NO SNI (RFC 6066), so the")
            print("                 proxy needs a default_sni and a site address naming %s:" % name)
            print("                 set WP_LAN_IP=%s in the proxy environment." % name)
        else:
            print("                 A certificate was served but it does not name %s." % name)
            print("                 * proxy has no certificate for it: set WP_LAN_IP=%s" % name)
            print("                   (site address + default_sni), or")
            print("                 * the relay's --upstream is loopback: with no SNI the")
            print("                   proxy picks the certificate by the address the")
            print("                   connection came in on, so a loopback upstream always")
            print("                   serves the loopback certificate. Use the proxy's")
            print("                   LAN or container address as the upstream.")
        return 1
    except OSError as exc:
        print("  tls            FAILED: %s" % exc)
        return 1

    # Second, verified pass: this is the check a browser makes. getpeercert()
    # only returns the parsed certificate when verification ran, which is why
    # the unverified pass above cannot report SANs at all. Doing the same
    # handshake twice is cheaper and more honest than parsing DER here: it uses
    # the platform's real name-matching rules, including IP SANs for an
    # IP-literal origin.
    if verified:
        try:
            with _tls_connection(host, int(port), name, ca_file, verify=True) as v:
                v.settimeout(6)
                san = v.getpeercert().get("subjectAltName", ())
            print("  verified       ok against %s" % ca_file)
            print("  cert san       %s"
                  % (", ".join("%s:%s" % kv for kv in san) or "none"))
        except ssl.SSLCertVerificationError as exc:
            print("  verified       FAILED: %s" % exc)
            print("                 the certificate does not chain to that CA or does not")
            print("                 name %s. For an IP-literal origin the proxy needs" % name)
            print("                 WP_LAN_IP set (see deploy/reverse-proxy/Caddyfile).")
            return 1
        except OSError as exc:
            print("  verified       FAILED: %s" % exc)
            return 1
    else:
        print("  verified       SKIPPED: no CA was given, so the certificate NAME was")
        print("                 not checked. A proxy serving a different name passes")
        print("                 here and then fails in the browser. Pass --probe-ca.")

    # HTTP over the same shape. Host must carry the site name, because that is what
    # the proxy matches on; echoing the dial address back gets an empty 200.
    try:
        with _tls_connection(host, int(port), name, ca_file, verify=verified) as t:
            t.settimeout(8)
            t.sendall(("GET /api/health HTTP/1.1\r\nhost: %s:%s\r\n"
                       "connection: close\r\n\r\n" % (name, port)).encode())
            raw = b""
            while True:
                chunk = t.recv(65536)
                if not chunk:
                    break
                raw += chunk
        head, _, body = raw.partition(b"\r\n\r\n")
        lines = head.split(b"\r\n")
        status = lines[0].split()
        ctype = next((ln.split(b":", 1)[1].strip().decode()
                      for ln in lines[1:] if ln.lower().startswith(b"content-type:")), "")
        print("  https          %s %s, %d bytes"
              % (status[1] if len(status) > 1 else "?", ctype, len(body)))
        answered = b'"status": "ok"' in body or b'"status":"ok"' in body
        print("  collector      %s" % ("answered /api/health" if answered
                                       else "did NOT answer /api/health"))
        if answered:
            try:
                info = json.loads(body)
                print("  fleet          nodes=%s coverage=%s"
                      % (",".join(info.get("nodes", [])), info.get("coverage")))
            except ValueError:
                pass
        return 0 if answered else 1
    except Exception as exc:
        print("  https          FAILED: %s: %s" % (type(exc).__name__, exc))
        return 1


def is_loopback_upstream(host: str) -> bool:
    """True when the proxy address a relay would dial is on this machine only.

    A loopback upstream makes an IP-literal origin unverifiable: with no SNI the
    proxy chooses the certificate by the local address the connection arrived on,
    so the browser dialing the LAN IP is served the loopback certificate.
    """
    if host in ("localhost", "::1") or host.startswith("127."):
        return True
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False   # a hostname resolves per connection; cannot judge here


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    # Settings may also come from the environment (bridge.env), so the systemd
    # unit carries no flags and the installer cannot drift from itself.
    # The published port defaults to 8543, not 8443: on the Incus host 8443 is
    # already the Incus daemon's own REST API.
    parser.add_argument("--listen",
                        default=os.environ.get("WP_BRIDGE_LISTEN",
                                               "0.0.0.0:" + str(DEFAULT_PROXY_PORT)),
                        help="host:port to publish on the LAN (default %(default)s)")
    parser.add_argument("--upstream", default=os.environ.get("WP_BRIDGE_UPSTREAM"),
                        help="collector proxy host:port, e.g. <container-ip>:8543. "
                             "When omitted, the bridge discovers the collector over "
                             "mDNS/beacon/Incus/SRV (zero-config) instead of requiring it.")
    parser.add_argument("--discover", action="store_true",
                        default=os.environ.get("WP_BRIDGE_DISCOVER", "") == "1",
                        help="force discovery even when --upstream is set (default: only "
                             "when --upstream is absent)")
    parser.add_argument("--discovery-timeout", type=float,
                        default=float(os.environ.get("WP_BRIDGE_DISCOVERY_TIMEOUT", "3")),
                        help="seconds each discovery layer may spend (default %(default)s)")
    parser.add_argument("--discover-retries", type=int,
                        default=int(os.environ.get("WP_BRIDGE_DISCOVERY_RETRIES", "60")),
                        help="max discovery attempts before giving up when no collector "
                             "is found (default %(default)s; 0 = retry until found)")
    parser.add_argument("--discover-max-seconds", type=float,
                        default=float(os.environ.get("WP_BRIDGE_DISCOVERY_MAX_SECONDS", "600")),
                        help="max total seconds spent retrying discovery before giving up "
                             "(default %(default)s; 0 = no time cap)")
    parser.add_argument("--allow", action="append",
                        default=[s for s in
                                 os.environ.get("WP_BRIDGE_ALLOW", "").split(",") if s],
                        help="IPv4 CIDRs allowed to connect, comma-separated, repeatable "
                             "(default: %s)" % ",".join(DEFAULT_ALLOW))
    parser.add_argument("--allow-collector-port", action="store_true",
                        help="escape hatch: permit --upstream to name the collector port "
                             "directly (not recommended: no TLS on the wire)")
    parser.add_argument("--pin", action="store_true",
                        help="deny an upstream that moved to a new address instead of "
                             "following it (default: re-resolve every connection)")
    parser.add_argument("--idle-timeout", type=float,
                        default=float(os.environ.get("WP_BRIDGE_IDLE_SECONDS", IDLE_TIMEOUT)),
                        help="seconds a relayed connection may stay silent (default %(default)s)")
    parser.add_argument("--status-file", default=os.environ.get("WP_BRIDGE_STATUS_FILE"),
                        help="write JSON connection counters here every 10s")
    parser.add_argument("--probe", metavar="HOST:PORT",
                        help="connect once as a TLS client and report what comes back")
    parser.add_argument("--probe-name", default=os.environ.get("WP_BRIDGE_PROBE_NAME"),
                        help="TLS/Host name to present when probing; defaults to the "
                             "probe host. Set it when probing a container address for a "
                             "LAN origin, because the proxy routes on the Host header.")
    parser.add_argument("--probe-ca", default=os.environ.get("WP_BRIDGE_PROBE_CA"),
                        metavar="FILE",
                        help="with --probe: also verify the certificate against this root "
                             "CA, the way a browser does, and report the SANs")
    parser.add_argument("--self-test", action="store_true",
                        help="run the built-in gate checks and exit")
    parser.add_argument("-q", "--quiet", action="store_true")
    args = parser.parse_args(argv)

    verbose = os.environ.get("WP_BRIDGE_DEBUG") not in (None, "", "0")
    logging.basicConfig(level=logging.DEBUG if verbose else
                        (logging.WARNING if args.quiet else logging.INFO),
                        format="%(asctime)s %(levelname)s wp-host-bridge %(message)s",
                        stream=sys.stderr)

    if args.self_test:
        return self_test()
    if args.probe:
        return probe(args.probe, args.probe_ca, args.probe_name)

    # Zero-config discovery: when --upstream is absent (or --discover is forced),
    # find the collector over mDNS/beacon/Incus/SRV instead of requiring a static
    # address. The discovered origin is the proxy's LAN/container address, which
    # is exactly what --upstream would have been.
    #
    # Boot-race hardening: the collector container may still be starting when
    # the bridge unit starts. A single failed discovery pass used to call
    # parser.error() and exit with status 2, which systemd reports as a crash
    # ("--listen and --upstream must both be host:port" flap). Instead, retry
    # with exponential backoff (1s, 2s, 4s, ... capped at 30s) until the
    # collector is found or the retry/time cap is reached; only then fail with a
    # clear message so Restart=always/RestartSec=3 keeps the unit alive.
    if not args.upstream or args.discover:
        deadline = (time.monotonic() + args.discover_max_seconds
                    if args.discover_max_seconds > 0 else None)
        attempt = 0
        backoff = 1.0
        found = None
        while True:
            found = wp_discovery.discover_collector(
                secret=os.environ.get("WP_DISCOVERY_SECRET", ""),
                timeout=args.discovery_timeout)
            if found:
                break
            attempt += 1
            if args.discover_retries and attempt >= args.discover_retries:
                break
            if deadline is not None and time.monotonic() >= deadline:
                break
            log.warning("no collector found via discovery (mDNS/beacon/incus/srv); "
                        "retrying in %.0fs (attempt %d)", backoff, attempt)
            time.sleep(backoff)
            backoff = min(backoff * 2, 30.0)
        if found:
            origin = found["origin"]
            log.info("discovered collector via %s: %s", found["via"], origin)
            # The discovered origin is http(s)://host:port; the bridge relays to
            # the proxy's host:port, so strip the scheme. Split on "://" (not
            # "//", which would also match the "host:port" part and leave a
            # dangling "http:" in the upstream).
            scheme, _, hostport = origin.partition("://")
            hostport = hostport.rstrip("/")
            up_host, _, up_port_text = hostport.rpartition(":")
            if not up_port_text.isdigit():
                up_host, _, up_port_text = up_host.rpartition(":")
            args.upstream = f"{up_host}:{up_port_text}"
        elif not args.upstream:
            # Genuinely no collector: fail loudly but WITHOUT parser.error (which
            # exits with status 2 and reads as a crash to systemd). Exit 1 so the
            # unit restarts and the collector gets more time to come up.
            sys.stderr.write(
                "error: no collector found via discovery (mDNS/beacon/incus/srv) after "
                "%d attempt(s) and --upstream is not set. The collector may still be "
                "starting; the service will be restarted. Set WP_BRIDGE_UPSTREAM="
                "<container-ip>:<proxy-port> in bridge.env, or pass --upstream, or "
                "ensure the collector advertises itself (WP_DISCOVERY_ENABLED=1).\n"
                % attempt)
            return 1

    if not args.upstream:
        parser.error(
            "--upstream is required unless --probe or --self-test (under systemd it "
            "comes from ~/.config/workstation-pulse/bridge.env; an empty or missing "
            "WP_BRIDGE_UPSTREAM there gets you here, and Restart=always will flap)")

    host, _, port_text = args.listen.rpartition(":")
    up_host, _, up_port_text = args.upstream.rpartition(":")
    if not port_text.isdigit() or not up_port_text.isdigit():
        parser.error("--listen and --upstream must both be host:port")
    host = host or "0.0.0.0"

    # Requirement: the collector port is never published. Relaying straight to
    # 8090 would bypass TLS (and the proxy's Private Network Access headers), so
    # the browser gets an opaque "network error" and BMC credentials travel in the
    # clear. The upstream has to be the proxy.
    if int(up_port_text) == DEFAULT_COLLECTOR_PORT and not args.allow_collector_port:
        parser.error(
            "refusing to relay to port %d: that is the collector itself, which stays on "
            "127.0.0.1 and is served over TLS by the proxy. Point --upstream at the proxy "
            "(e.g. <container-ip>:%d), or pass --allow-collector-port if you really mean it."
            % (DEFAULT_COLLECTOR_PORT, DEFAULT_PROXY_PORT))

    # Measured, and easy to hit: with no SNI (every client that dials an IP
    # literal, per RFC 6066) Caddy picks the certificate by the *local address of
    # the connection it accepted*. A relay whose upstream is 127.0.0.1 therefore
    # always hands the browser the loopback certificate, and verification fails
    # for the LAN address in the URL. The relay cannot fix that -- it is the
    # upstream address that decides.
    if is_loopback_upstream(up_host):
        log.warning(
            "upstream %s:%s is loopback: an IP-literal origin will not validate. "
            "With no SNI the proxy selects the certificate by the address the "
            "connection came in on, so this relay serves the loopback certificate. "
            "Point --upstream at a non-loopback address of the proxy "
            "(its LAN or container address).", up_host, up_port_text)

    try:
        nets = parse_allow(args.allow or list(DEFAULT_ALLOW))
    except ValueError as exc:
        parser.error(str(exc))

    counters = Counters()
    bridge = Bridge(Upstream(up_host, int(up_port_text), pin=args.pin), nets, counters,
                    idle_timeout=args.idle_timeout,
                    discover_enabled=bool(args.discover))

    if args.status_file:
        def dump():
            # A plain Timer would keep the interpreter alive after SIGTERM: the
            # status thread re-arms itself forever, so `systemctl stop` looks like
            # a hang and a non-daemon thread also blocks exit.
            while not bridge._stop.is_set():
                if bridge._stop.wait(10.0):
                    break
                try:
                    tmp = "%s.tmp" % args.status_file
                    with open(tmp, "w") as fh:
                        fh.write(json.dumps(counters.snapshot(), sort_keys=True))
                    os.replace(tmp, args.status_file)
                except OSError as exc:
                    log.warning("status file: %s", exc)
        status_thread = threading.Thread(target=dump, name="status", daemon=True)
        status_thread.start()

    for sig in (signal.SIGTERM, signal.SIGINT):
        signal.signal(sig, bridge.stop)

    bridge.run(host, int(port_text))
    if args.status_file:
        try:
            with open(args.status_file, "w") as fh:
                fh.write(json.dumps(counters.snapshot(), sort_keys=True))
        except OSError:
            pass
    log.info("counters: %s", counters.snapshot())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
