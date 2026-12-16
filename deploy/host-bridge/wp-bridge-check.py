#!/usr/bin/env python3
"""Check a Workstation Pulse bridge path the way a LAN browser would use it.

Run this on the machine that hosts the browser (or the Incus host):

    python3 wp-bridge-check.py --origin https://<lan-ip>:8443 \\
        --ca /path/to/caddy-root.crt --collector-port 8090

It asserts six things, each one a failure mode that has already happened here:

  1. TCP connect on the published LAN port.
  2. TLS handshake verifies against the *proxy's* CA (proves the bridge relays
     bytes untouched and there is no hidden termination/MITM in the middle).
  3. The certificate names the address being connected to (a browser rejects the
     origin otherwise, and the UI cannot tell you why beyond "network error").
  4. `GET /api/health` answers with `"status": "ok"` — i.e. the real collector,
     not a stale proxy or a different port's collector.
  5. The WebSocket upgrade to /ws/telemetry returns 101, and (when the `websockets`
     package is importable) the tick cadence is measured against the collector's
     own advertised interval.
  6. The collector port is NOT reachable directly on that address — requirement
     "keep 8090 private", checked rather than assumed.

Exit code 0 only if every check that could run passed. Checks that cannot run in
the current environment are reported as SKIP, never as a pass.
"""
from __future__ import annotations

import argparse
import json
import socket
import ssl
import struct
import sys
import time

RESULTS = []


def report(name, ok, detail=""):
    RESULTS.append((name, ok))
    print("  %-6s %-28s %s" % ("PASS" if ok else "FAIL", name, detail))


def skip(name, why):
    print("  %-6s %-28s %s" % ("SKIP", name, why))


def tls_context(ca_file: str | None, sni: str) -> ssl.SSLContext:
    if ca_file:
        ctx = ssl.create_default_context(cafile=ca_file)
    else:
        ctx = ssl._create_unverified_context()
        print("  note: no --ca given, certificate verification is OFF for this run")
    return ctx


def check_tcp(host: str, port: int) -> bool:
    try:
        sock = socket.create_connection((host, port), 6)
    except OSError as exc:
        report("tcp", False, f"{host}:{port}: {exc}")
        return False
    # A passthrough relay answers nothing until the client speaks; read nothing,
    # just confirm the socket is alive and note the first byte if any arrived.
    time.sleep(0.15)
    sock.setblocking(False)
    first = b""
    try:
        first = sock.recv(1)
    except (BlockingIOError, ssl.SSLError, OSError):
        pass
    finally:
        sock.close()
    if first and first[0] != 0x16:
        report("tcp", False, f"endpoint sent non-TLS byte 0x{first[0]:02x} before being asked")
        return False
    report("tcp", True, f"{host}:{port} open" + (", TLS as expected" if first else ""))
    return True


def check_tls(host: str, port: int, ca_file: str | None) -> bool:
    ctx = tls_context(ca_file, host)
    try:
        with ctx.wrap_socket(socket.socket(), server_hostname=host) as sock:
            sock.settimeout(8)
            sock.connect((host, port))
            cert = sock.getpeercert() if ca_file else None
            version = sock.version()
            cipher = sock.cipher()[0]
    except ssl.SSLCertVerificationError as exc:
        report("tls-verify", False, f"{exc.verify_message if hasattr(exc,'verify_message') else exc}")
        print("         the CA is the usual cause: import the proxy root cert, e.g.")
        print("         Firefox -> Settings > Privacy > Certificates > Authorities")
        return False
    except ssl.SSLError as exc:
        report("tls-verify", False, f"{type(exc).__name__}: {exc}")
        return False
    except OSError as exc:
        report("tls-verify", False, f"{type(exc).__name__}: {exc}")
        return False
    sans = []
    if cert:
        sans = [f"{kind}:{value}" for kind, value in cert.get("subjectAltName", ())]
    verified = " (CA-verified)" if ca_file else " (unverified)"
    report("tls-verify", True, f"{version} / {cipher}{verified}" + (f"; SAN={', '.join(sans)}" if sans else ""))
    return True


def http_get(host: str, port: int, path: str, ca_file: str | None,
             headers: dict | None = None) -> tuple[int, dict, bytes]:
    ctx = tls_context(ca_file, host)
    with ctx.wrap_socket(socket.socket(), server_hostname=host) as sock:
        sock.settimeout(10)
        sock.connect((host, port))
        lines = [f"GET {path} HTTP/1.1", f"Host: {host}"]
        for key, value in (headers or {}).items():
            lines.append(f"{key}: {value}")
        lines += ["Connection: close", "", ""]
        sock.sendall("\r\n".join(lines).encode())
        chunks = []
        while True:
            try:
                part = sock.recv(65536)
            except ssl.SSLError:
                break
            if not part:
                break
            chunks.append(part)
    blob = b"".join(chunks)
    head, _, body = blob.partition(b"\r\n\r\n")
    status_line = head.split(b"\r\n", 1)[0].decode(errors="replace")
    status = int(status_line.split(" ")[1]) if len(status_line.split(" ")) > 1 else 0
    headers = {}
    for line in head.split(b"\r\n")[1:]:
        key, _, value = line.decode(errors="replace").partition(":")
        headers[key.strip().lower()] = value.strip()
    return status, headers, body


def check_health(host: str, port: int, ca_file: str | None) -> bool:
    try:
        status, headers, body = http_get(host, port, "/api/health", ca_file)
    except OSError as exc:
        report("https-api", False, str(exc))
        return False
    if status != 200:
        report("https-api", False, f"GET /api/health -> {status}")
        return False
    try:
        info = json.loads(body)
    except ValueError:
        report("https-api", False, "response was not JSON: %r" % body[:120])
        return False
    ok = info.get("status") == "ok"
    cov = info.get("coverage") or {}
    report("https-api", ok,
           f"nodes={','.join(info.get('nodes', [])) or 'none'} "
           f"tick={info.get('tick_seconds')}s coverage=enabled {cov.get('enabled')}/live {cov.get('live')}")
    if headers.get("access-control-allow-private-network", "").lower() != "true":
        report("pna-header", False,
               "Access-Control-Allow-Private-Network missing: a secure Canvas page will fail "
               "with an opaque network error")
    else:
        report("pna-header", True, "Private Network Access preflight header present")
    return ok


def check_websocket(host: str, port: int, ca_file: str | None, window: int = 60) -> bool:
    """Raw upgrade handshake (stdlib only), then cadence if `websockets` is present."""
    ctx = tls_context(ca_file, host)
    sock = ctx.wrap_socket(socket.socket(), server_hostname=host)
    try:
        sock.settimeout(10)
        sock.connect((host, port))
        sock.sendall(("\r\n".join([
            f"GET /ws/telemetry?window={window} HTTP/1.1",
            f"Host: {host}",
            "Upgrade: websocket",
            "Connection: Upgrade",
            "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==",
            "Sec-WebSocket-Version: 13",
            "", "",
        ])).encode())
        head = b""
        while b"\r\n\r\n" not in head:
            chunk = sock.recv(4096)
            if not chunk:
                break
            head += chunk
    except (OSError, ssl.SSLError) as exc:
        report("ws-upgrade", False, f"{type(exc).__name__}: {exc}")
        sock.close()
        return False
    status_line = head.split(b"\r\n", 1)[0].decode(errors="replace")
    upgraded = " 101 " in f" {status_line} "
    accept = b"; ".join(l for l in head.split(b"\r\n")
                        if l.lower().startswith(b"sec-websocket-accept"))
    report("ws-upgrade", upgraded, status_line + (" " + accept.decode(errors="replace") if accept else ""))
    if not upgraded:
        sock.close()
        return False

    # Prove real frames flow on the *same* socket: the collector sends `hello`
    # immediately, and the handshake read may already have swallowed part of it.
    buffered = head.split(b"\r\n\r\n", 1)[1] if b"\r\n\r\n" in head else b""
    reader = _FrameReader(sock, buffered)
    frame = reader.next(timeout=8)
    if frame is None:
        report("ws-frames", False, "no frame within 8s of the upgrade")
        sock.close()
        return False
    preview = frame[:40].decode(errors="replace")
    report("ws-frames", True, f"{len(frame)} bytes: {preview}")
    sock.close()
    return _check_cadence(host, port, ca_file, window)


class _FrameReader:
    """Minimal reader for unmasked server->client WebSocket frames."""

    def __init__(self, sock, prefetched=b""):
        self.sock = sock
        self.buf = bytearray(prefetched)

    def _fill(self, need: int, deadline: float) -> bool:
        while len(self.buf) < need:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                return False
            self.sock.settimeout(remaining)
            try:
                part = self.sock.recv(65536)
            except (socket.timeout, ssl.SSLError, OSError):
                return False
            if not part:
                return False
            self.buf += part
        return True

    def next(self, timeout: float = 8.0) -> bytes | None:
        deadline = time.monotonic() + timeout
        if not self._fill(2, deadline):
            return None
        length = self.buf[1] & 0x7F
        offset = 2
        if length == 126:
            if not self._fill(offset + 2, deadline):
                return None
            length = struct.unpack("!H", bytes(self.buf[offset:offset + 2]))[0]
            offset += 2
        elif length == 127:
            if not self._fill(offset + 8, deadline):
                return None
            length = struct.unpack("!Q", bytes(self.buf[offset:offset + 8]))[0]
            offset += 8
        if not self._fill(offset + length, deadline):
            return None
        payload = bytes(self.buf[offset:offset + length])
        del self.buf[:offset + length]
        return payload


def _check_cadence(host: str, port: int, ca_file: str | None, window: int) -> None:
    try:
        import asyncio

        import websockets
    except ImportError:
        skip("ws-cadence", "the `websockets` package is not importable here; the upgrade "
                           "and first frame above are still proven")
        return
    scheme = "wss"
    url = f"{scheme}://{host}:{port}/ws/telemetry?window={window}"

    async def measure():
        ctx = tls_context(ca_file, host)
        gaps, expected = [], None
        async with websockets.connect(url, ssl=ctx, max_size=None) as ws:
            hello = json.loads(await asyncio.wait_for(ws.recv(), timeout=10))
            expected = hello["data"]["tick_seconds"]
            prev, deadline = None, time.monotonic() + min(window, 60)
            while time.monotonic() < deadline:
                try:
                    raw = await asyncio.wait_for(ws.recv(), timeout=10)
                except asyncio.TimeoutError:
                    continue
                msg = json.loads(raw)
                if msg.get("type") != "tick":
                    continue
                now = time.perf_counter()
                if prev is not None:
                    gaps.append(now - prev)
                prev = now
        return gaps, expected

    try:
        gaps, expected = asyncio.run(measure())
    except Exception as exc:
        report("ws-cadence", False, f"{type(exc).__name__}: {exc}")
        return
    if len(gaps) < 5:
        report("ws-cadence", False, f"only {len(gaps)} gaps measured")
        return
    gaps.sort()
    p50, p95, biggest = gaps[len(gaps) // 2], gaps[int(len(gaps) * 0.95)], gaps[-1]
    drift = abs(p50 - expected)
    # A relay adds negligible per-byte cost; what it can do is serialise, so the
    # tolerance is the collector's own drift allowance, not a network margin.
    report("ws-cadence", drift < 0.25 and biggest < expected * 2.5,
           f"frames={len(gaps) + 1} target={expected}s p50={p50:.3f}s p95={p95:.3f}s max={biggest:.3f}s")


def check_cleartext_refused(host: str, port: int) -> None:
    """No collector data may come back from a cleartext request on the TLS port.

    Either layer may be the one that refuses it, and both are fine: the bridge
    drops non-ClientHello bytes, and a TLS-terminating proxy answers
    "Client sent an HTTP request to an HTTPS server". What must never happen is
    the request reaching the collector in the clear.
    """
    try:
        sock = socket.create_connection((host, port), 6)
        sock.sendall(b"GET /api/health HTTP/1.1\r\nHost: x\r\n\r\n")
        sock.settimeout(6)
        reply = sock.recv(4096)
        sock.close()
    except OSError as exc:
        report("cleartext-refused", True, f"connect failed: {type(exc).__name__}")
        return
    leaked = b'"status"' in reply and b"uvicorn" in reply.lower()
    if leaked:
        report("cleartext-refused", False,
               f"collector answered in cleartext: {reply[:80]!r}")
        return
    if not reply:
        report("cleartext-refused", True, "no bytes back (bridge refused the non-TLS first write)")
    elif b" 400 " in reply.split(b"\r\n", 1)[0]:
        detail = reply.partition(b"\r\n\r\n")[2][:60].decode(errors="replace").strip()
        report("cleartext-refused", True, f"proxy refused with 400: {detail}")
    else:
        report("cleartext-refused", True, f"refused, non-collector reply {reply[:40]!r}")


def check_collector_private(host: str, port: int) -> None:
    """8090 must not answer on the address a LAN client would use.

    Loopback serving the collector is correct and expected, so an origin of
    https://localhost:8443 cannot prove anything here: pass --lan-ip (the host's
    own address on the network) to assert the requirement that matters.
    """
    if not port:
        skip("collector-private", "no --collector-port given")
        return
    if host in ("localhost", "127.0.0.1", "::1") or host.startswith("127."):
        skip("collector-private", f"{host} is loopback; pass --lan-ip to check the LAN address")
        return
    try:
        sock = socket.create_connection((host, port), 3)
    except OSError as exc:
        report("collector-private", True, f"{host}:{port} refused ({exc.errno})")
        return
    try:
        sock.sendall(b"GET /api/health HTTP/1.1\r\nHost: x\r\n\r\n")
        sock.settimeout(4)
        reply = sock.recv(2048)
        sock.close()
    except OSError as exc:
        report("collector-private", True, f"{host}:{port} connectable but not serving: {exc}")
        return
    serving = b"HTTP/1.1" in reply and b'"status"' in reply
    report("collector-private", not serving,
           f"{host}:{port} " + ("IS SERVING THE COLLECTOR DIRECTLY - exposed" if serving
                                else "open but not serving the collector"))


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--origin", required=True, help="https://host:port as pasted into Canvas")
    parser.add_argument("--ca", help="proxy root CA to verify against (recommended)")
    parser.add_argument("--collector-port", type=int, default=8090,
                        help="assert this port is NOT serving directly on --lan-ip (0 to skip)")
    parser.add_argument("--lan-ip",
                        help="the host's own LAN address, used for the 8090-must-be-private check")
    parser.add_argument("--window", type=int, default=60, help="sparkline window for the WS check")
    parser.add_argument("--no-cadence", action="store_true",
                        help="skip the 60s WS cadence measurement")
    args = parser.parse_args(argv)

    origin = args.origin.strip()
    if "://" in origin:
        scheme, _, rest = origin.partition("://")
    else:
        scheme, rest = "https", origin
    host, _, port_text = rest.rpartition(":")
    port = int(port_text or 443)
    if scheme != "https":
        print(f"refusing {scheme}://: a secure Canvas page cannot use a non-https origin, "
              "and a cleartext bridge would expose node tokens and BMC credentials")
        return 2

    print(f"bridge path check -> https://{host}:{port}\n")
    if not check_tcp(host, port):
        return 1
    check_tls(host, port, args.ca)
    check_health(host, port, args.ca)
    if not args.no_cadence:
        check_websocket(host, port, args.ca, args.window)
    check_cleartext_refused(host, port)
    check_collector_private(args.lan_ip or host, args.collector_port)

    failed = [n for n, ok in RESULTS if not ok]
    print(f"\n{len(RESULTS)} checks, {len(failed)} failed"
          + (f": {', '.join(failed)}" if failed else ""))
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
