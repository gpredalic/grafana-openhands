"""Caddy-version compatibility guards for the shipped proxy config.

The Caddyfile was developed against Caddy 2.9.1, but a distro package on the user's
host may be much older (Ubuntu 24.04 / Debian 13 ship 2.6.2). Two measured
differences matter, and both are security-relevant:

* `format filter { request>headers delete }` — the flat shorthand — does not parse
  on 2.6.2. Upstream only taught FilterEncoder.UnmarshalCaddyfile to treat an
  unknown subdirective as a field in 2.8; 2.6.2's parser accepts only `wrap` and
  `fields`, and aborts with "unrecognized subdirective request>headers". Verified
  here against the real 2.6.2 binary (see _old_caddy()).
* `wrap` is *required* on 2.6.2: FilterEncoder.Provision returns
  `missing "wrap" (must specify an underlying encoder)`, so the block parses and
  `caddy adapt` succeeds, but `caddy validate`/`caddy run` fail. 2.9.1 defaults to
  JSON when `wrap` is omitted, so a config written on 2.9.1 can be quietly
  unrunnable on 2.6.2.

Both filter blocks therefore use the form that every supported release accepts:
`format filter { wrap json fields { … } }`. Measured: the adapted logging JSON is
identical on 2.6.2 and 2.9.1 apart from the `mode` key (2.6.2's FileWriter has no
`mode` subdirective and drops it silently — the units' UMask=0077 and
stack-user.sh's `umask 077` cover that), and a live proxy on each version writes
0 token values and 0 header maps to its process log for a Host it does not serve,
where the same config with the global block removed writes 2.

deploy/lib/caddy-compat.sh enforces this at install time, and it must be wired into
every path that starts Caddy — tested below.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import time
import unittest

REPO = pathlib.Path(__file__).resolve().parents[2]
CADDYFILE = REPO / "deploy" / "reverse-proxy" / "Caddyfile"
LIB = REPO / "deploy" / "lib" / "caddy-compat.sh"


def _caddy_binaries() -> dict:
    """Any Caddy on this box, keyed by its reported version."""
    cands = [os.environ.get("WP_CADDY_BIN") or "", os.environ.get("WP_CADDY_262_BIN") or "",
             shutil.which("caddy") or "", "/tmp/caddy",
             "/tmp/caddy-dl/root/usr/bin/caddy", "/usr/bin/caddy", "/usr/local/bin/caddy"]
    out = {}
    for c in filter(None, dict.fromkeys(cands)):
        p = pathlib.Path(c)
        if not (p.is_file() and os.access(p, os.X_OK)):
            continue
        ver = subprocess.run([c, "version"], capture_output=True, text=True).stdout
        m = re.search(r"(\d+\.\d+\.\d+)", ver)
        if m:
            out.setdefault(m.group(1), c)
    return out


BINARIES = _caddy_binaries()
NEWEST = max(BINARIES, key=lambda v: tuple(map(int, v.split(".")))) if BINARIES else None
OLDEST = min(BINARIES, key=lambda v: tuple(map(int, v.split(".")))) if BINARIES else None


def adapt(caddy: str, text: str, env: dict | None = None) -> subprocess.CompletedProcess:
    tmp = pathlib.Path("/tmp") / f"wp-caddy-adapt-{os.getpid()}.Caddyfile"
    tmp.write_text(text)
    full = dict(os.environ)
    full.setdefault("WP_LAN_IP", "192.168.50.41")
    full["WP_ACCESS_LOG"] = "/tmp/wp-test-access.log"
    if env:
        full.update(env)
    try:
        return subprocess.run([caddy, "adapt", "--config", str(tmp), "--adapter", "caddyfile"],
                              capture_output=True, text=True, timeout=60, env=full)
    finally:
        tmp.unlink(missing_ok=True)


def validate(caddy: str, text: str) -> subprocess.CompletedProcess:
    tmp = pathlib.Path("/tmp") / f"wp-caddy-valid-{os.getpid()}.Caddyfile"
    tmp.write_text(text)
    full = dict(os.environ)
    full.setdefault("WP_LAN_IP", "192.168.50.41")
    full["WP_ACCESS_LOG"] = "/tmp/wp-test-access.log"
    try:
        return subprocess.run([caddy, "validate", "--config", str(tmp), "--adapter", "caddyfile"],
                              capture_output=True, text=True, timeout=60, env=full)
    finally:
        tmp.unlink(missing_ok=True)


class TestShippedConfigIsPortable(unittest.TestCase):
    """Text-level: must hold even on a host with no Caddy installed."""

    def test_no_filter_block_uses_the_2_8_only_shorthand(self):
        text = CADDYFILE.read_text()
        blocks = re.findall(r"format filter \{\n(.*?)\n\t\t\t?\}", text, re.S)
        self.assertEqual(len(blocks), 2,
                         "the scrubbing must appear twice: the global default logger "
                         "and the site's named access log")
        for body in blocks:
            first = next((ln.strip() for ln in body.splitlines() if ln.strip()), "")
            self.assertNotIn(">", first.split("{")[0],
                             f"`{first}` is the flat shorthand, which Caddy < 2.8 cannot parse "
                             "(distro packages are older than the dev box)")

    def test_every_filter_block_wraps_an_encoder(self):
        """2.6.2 requires `wrap`: it provisions no default encoder, so a block that
        parses on 2.9.1 can still fail to start on 2.6.2."""
        text = CADDYFILE.read_text()
        self.assertEqual(len(re.findall(r"format filter \{", text)), 2)
        for m in re.finditer(r"format filter \{\n(\s*)wrap json", text):
            self.assertTrue(m.group(1))
        self.assertEqual(len(re.findall(r"^\s*wrap json$", text, re.M)), 2,
                         "both filter blocks must state `wrap json` explicitly")
        self.assertEqual(len(re.findall(r"^\s*fields \{$", text, re.M)), 2,
                         "both filter blocks must nest their fields under `fields { }`")

    def test_the_log_mode_difference_is_documented(self):
        text = CADDYFILE.read_text()
        self.assertRegex(text, r"# .*mode.*needs Caddy >= 2\.8|no such subdirective",
                         "the `mode 0640` block is silently ignored before Caddy 2.8; the file "
                         "must say so, otherwise a reader assumes the file mode is enforced")


class TestGateLibrary(unittest.TestCase):
    def test_sourceable_and_exposes_the_api(self):
        src = LIB.read_text()
        for fn in ("wp_caddy_version", "wp_ver_lt", "wp_caddy_gate"):
            self.assertRegex(src, rf"(?m)^{fn}\(\)",
                             f"deploy/lib/caddy-compat.sh lost {fn}()")

    def test_version_parsing_and_comparison(self):
        real = BINARIES.get(NEWEST) if NEWEST else None
        script = (f'set -uo pipefail\nsource "{LIB}"\n'
                  'printf "%s|" "$(wp_caddy_version /nonexistent-caddy)"\n'
                  + (f'printf "%s|" "$(wp_caddy_version "{real}")"\n' if real else 'printf "|"\n')
                  + 'wp_ver_lt 2.6.2 2.8.0 && echo lt-yes || echo lt-no\n'
                  + 'wp_ver_lt 2.9.1 2.6.2 && echo rev-yes || echo rev-no\n'
                  + 'wp_ver_lt 2.6.2 2.6.2 && echo eq-yes || echo eq-no\n'
                  + 'wp_ver_lt 2.10.0 2.9.0 && echo ten-yes || echo ten-no\n')
        r = subprocess.run(["bash", "-c", script], capture_output=True, text=True)
        fields = r.stdout.split("|")
        self.assertEqual(fields[0], "", "a missing binary must yield no version")
        if NEWEST:
            self.assertEqual(fields[1].strip(), NEWEST,
                             "the version probe must reduce `vX.Y.Z h1:…` to X.Y.Z")
        self.assertIn("lt-yes", r.stdout)
        self.assertIn("rev-no", r.stdout)
        self.assertIn("eq-no", r.stdout)
        self.assertIn("ten-no", r.stdout,
                      "2.10.0 must not compare below 2.9.0: string comparison would get this wrong")

    @unittest.skipIf(NEWEST is None, "no caddy binary on this host")
    def test_gate_passes_the_shipped_config(self):
        script = f'set -uo pipefail\nsource "{LIB}"\nexport WP_LAN_IP=192.168.50.41 WP_ACCESS_LOG=/tmp/wp-test-access.log\n' \
                 f'wp_caddy_gate "{BINARIES[NEWEST]}" "{CADDYFILE}"\n'
        r = subprocess.run(["bash", "-c", script], capture_output=True, text=True, timeout=120)
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)

    @unittest.skipIf(NEWEST is None, "no caddy binary on this host")
    def test_gate_fails_when_the_global_block_is_removed(self):
        """The exact regression that leaked X-Node-Token into the journal."""
        text = CADDYFILE.read_text()
        m = re.search(r"\n\tlog \{\n(?:\t\t.*\n)+?\t\}\n(?=\n\t# Serve the LAN-IP)", text)
        self.assertIsNotNone(m, "the global log block is not where the scrubbing tests expect it")
        stripped = text[:m.start()] + "\n" + text[m.end():]
        self.assertEqual(len(re.findall(r"format filter \{", stripped)), 1,
                         "removing the global block must leave exactly the site-level filter")
        tmp = pathlib.Path("/tmp") / f"wp-noglobal-{os.getpid()}.Caddyfile"
        tmp.write_text(stripped)
        try:
            script = f'set -uo pipefail\nsource "{LIB}"\nexport WP_LAN_IP=192.168.50.41 WP_ACCESS_LOG=/tmp/wp-test-access.log\n' \
                     f'wp_caddy_gate "{BINARIES[NEWEST]}" "{tmp}"\n'
            r = subprocess.run(["bash", "-c", script], capture_output=True, text=True, timeout=120)
        finally:
            tmp.unlink(missing_ok=True)
        self.assertNotEqual(r.returncode, 0,
                            "the gate accepted a config whose default logger writes the "
                            "request header map — that is the token leak")
        self.assertIn("default", r.stderr)

    @unittest.skipIf(NEWEST is None, "no caddy binary on this host")
    def test_gate_fails_on_an_unparseable_config(self):
        tmp = pathlib.Path("/tmp") / f"wp-broken-{os.getpid()}.Caddyfile"
        tmp.write_text("{\n\tthis is not caddy\n}\nlocalhost:8443 {\n\treverse_proxy 127.0.0.1:8090\n}\n")
        try:
            script = f'set -uo pipefail\nsource "{LIB}"\nwp_caddy_gate "{BINARIES[NEWEST]}" "{tmp}"\n'
            r = subprocess.run(["bash", "-c", script], capture_output=True, text=True, timeout=120)
        finally:
            tmp.unlink(missing_ok=True)
        self.assertNotEqual(r.returncode, 0)
        self.assertIn("Refusing to start", r.stderr)

    @unittest.skipIf(OLDEST is None or OLDEST == NEWEST,
                     "needs two different Caddy versions (set WP_CADDY_262_BIN)")
    def test_the_same_file_adaptably_identically_on_both_versions(self):
        """The portability claim: both releases produce the same logging config, so an
        old distro Caddy behaves the same as the one the config was written against."""
        old = adapt(BINARIES[OLDEST], CADDYFILE.read_text())
        new = adapt(BINARIES[NEWEST], CADDYFILE.read_text())
        self.assertEqual(old.returncode, 0, old.stderr[:300])
        self.assertEqual(new.returncode, 0, new.stderr[:300])
        jo, jn = json.loads(old.stdout), json.loads(new.stdout)
        # `mode` is the one accepted difference: 2.6.2's FileWriter has no such field.
        for cfg in (jo, jn):
            for logger in cfg["logging"]["logs"].values():
                (logger.get("writer") or {}).pop("mode", None)
        self.assertEqual(jo["logging"], jn["logging"],
                         f"{OLDEST} and {NEWEST} end up with different loggers")
        for name, logger in jo["logging"]["logs"].items():
            self.assertEqual(
                (logger["encoder"]["fields"].get("request>headers") or {}).get("filter"),
                "delete", f"{name} keeps the header map on {OLDEST}")

    @unittest.skipIf(OLDEST is None or OLDEST == NEWEST,
                     "needs two different Caddy versions (set WP_CADDY_262_BIN)")
    def test_the_2_8_shorthand_is_rejected_by_the_older_release(self):
        """Non-vacuity for the whole change: had the file kept the shorthand, the
        older distro Caddy could not have loaded it at all."""
        shorthand = CADDYFILE.read_text().replace(
            "\t\tformat filter {\n\t\t\twrap json\n\t\t\tfields {\n",
            "\t\tformat filter {\n", 1)
        old = adapt(BINARIES[OLDEST], shorthand)
        new = adapt(BINARIES[NEWEST], shorthand)
        self.assertEqual(new.returncode, 0,
                         f"{NEWEST} should accept the shorthand; this test is stale")
        self.assertNotEqual(old.returncode, 0,
                            f"{OLDEST} unexpectedly accepted the shorthand — the portability "
                            "claim needs re-measuring")
        self.assertIn("unrecognized subdirective", old.stderr)

    @unittest.skipIf(OLDEST is None or OLDEST == NEWEST,
                     "needs two different Caddy versions (set WP_CADDY_262_BIN)")
    def test_omitting_wrap_parses_but_does_not_validate_on_the_older_release(self):
        """`adapt` is not enough to prove a config runs: on 2.6.2 a filter block with
        no `wrap` parses and fails only at provision time. This is why the installers
        call `caddy validate` *and* the gate."""
        nowrap = CADDYFILE.read_text().replace("\t\t\twrap json\n", "", 1)
        self.assertNotEqual(nowrap, CADDYFILE.read_text(), "no `wrap json` to remove")
        self.assertEqual(adapt(BINARIES[OLDEST], nowrap).returncode, 0,
                         "adapt was expected to still parse this")
        val = validate(BINARIES[OLDEST], nowrap)
        self.assertNotEqual(val.returncode, 0)
        self.assertIn('missing "wrap"', val.stdout + val.stderr)
        self.assertEqual(validate(BINARIES[NEWEST], nowrap).returncode, 0,
                         f"{NEWEST} defaults the wrapped encoder; that asymmetry is the trap")


class TestEveryProxyStartIsGated(unittest.TestCase):
    """A gate nobody calls protects nothing: each start path must run it."""

    PATHS = {
        "deploy/install-user.sh": r'wp_caddy_gate "\$CB" "\$cf"',
        "deploy/install.sh": r"wp_caddy_gate .*caddyfile",
        "deploy/stack-user.sh": r'wp_caddy_gate "\$cb" "\$cf"',
        "deploy/host-bridge/verify-bridge.sh": r'wp_caddy_gate "\$CB" "\$RUNDIR/Caddyfile"',
    }

    def test_start_paths_source_and_call_the_gate(self):
        for rel, call in self.PATHS.items():
            text = (REPO / rel).read_text()
            self.assertIn("lib/caddy-compat.sh", text, f"{rel} does not source the gate")
            self.assertRegex(text, call, f"{rel} never calls wp_caddy_gate where it starts Caddy")

    def test_the_gate_runs_after_validate_not_before(self):
        """validate proves the file parses; the gate proves the loggers scrub. If the
        gate ran first, a parse failure would surface as a confusing audit error."""
        for rel in ("deploy/install-user.sh", "deploy/stack-user.sh"):
            text = (REPO / rel).read_text()
            self.assertLess(text.index("validate --config"), text.index("wp_caddy_gate"),
                            f"{rel} gates before validating")

    def test_no_proxy_starts_without_the_gate(self):
        """Every `caddy run` in deploy/ must be preceded by a gate in the same script."""
        for rel in ("deploy/install-user.sh", "deploy/install.sh", "deploy/stack-user.sh",
                    "deploy/host-bridge/verify-bridge.sh", "deploy/host-bridge/install-host-bridge.sh"):
            text = (REPO / rel).read_text()
            if "caddy run" not in text and " run --config" not in text:
                continue
            self.assertIn("wp_caddy_gate", text, f"{rel} starts Caddy without the scrubbing gate")


if __name__ == "__main__":
    unittest.main()


def free_port() -> int:
    """An unused high port. Ask repeatedly rather than once: the ephemeral range can
    hand back a port a just-terminated test process still holds, which shows up as a
    confusing `bind: address already in use` from Caddy instead of a real failure."""
    import socket
    for _ in range(40):
        s = socket.socket()
        s.bind(("127.0.0.1", 0))
        p = s.getsockname()[1]
        s.close()
        probe = socket.socket()
        probe.settimeout(0.3)
        busy = probe.connect_ex(("127.0.0.1", p))
        probe.close()
        if busy != 0:
            return p
    raise AssertionError("no free port found")


def _listen_inodes(port: int) -> set:
    """Inodes of LISTEN sockets on `port`, from the kernel's own table.

    No `ss`/`netstat` in this sandbox: /proc/net/tcp{,6} state 0A, hex port.
    """
    out = set()
    for f in ("/proc/net/tcp", "/proc/net/tcp6"):
        for ln in open(f).read().splitlines()[1:]:
            p = ln.split()
            if p[3] == "0A" and int(p[1].split(":")[1], 16) == port:
                out.add(p[9])
    return out


def _socket_inodes(pid: int) -> set:
    pids = {str(pid)}
    for entry in os.listdir("/proc"):
        if not entry.isdigit() or entry in pids:
            continue
        try:
            stat = open(f"/proc/{entry}/stat").read().split()
        except OSError:
            continue
        if stat[3] == str(pid):          # ppid
            pids.add(entry)
    inodes = set()
    for pid in pids:
        fd = f"/proc/{pid}/fd"
        try:
            names = os.listdir(fd)
        except OSError:
            continue
        for name in names:
            try:
                tgt = os.readlink(f"{fd}/{name}")
            except OSError:
                continue
            if tgt.startswith("socket:["):
                inodes.add(tgt[8:-1])
    return inodes


class TestRootlessProxyNeverBindsPort80(unittest.TestCase):
    """Caddy's automatic HTTP->HTTPS redirect server is a listener on port 80.

    Reproduced here on the real Debian/Ubuntu 2.6.2 binary, as this unprivileged uid:
    with the shipped config minus `auto_https disable_redirects`, the proxy logs
    `enabling automatic HTTP->HTTPS redirects` and `server running
    "name":"remaining_auto_https_redirects"`, and it owns a fresh `:80` entry in
    /proc/net/tcp6 (`…:0050`). This sandbox cannot show the EACCES — its
    net.ipv4.ip_unprivileged_port_start is 0 — but the *attempt* is the whole
    failure: on Ubuntu 24.04 that threshold is 1024, so the bind returns
    "permission denied", the rootless unit dies, and Restart=always flaps it.
    Every site here is already on an explicit high port, so nothing is lost by
    turning the redirect server off; TLS, the local CA and wss all stay.
    """

    def _servers(self, caddy: str, text: str) -> dict:
        p = adapt(caddy, text)
        self.assertEqual(p.returncode, 0, p.stderr[-800:])
        return (json.loads(p.stdout).get("apps", {}).get("http", {}) or {}).get("servers") or {}

    def test_adapted_json_disables_redirects_on_every_server(self):
        if not BINARIES:
            self.skipTest("no caddy binary on this host")
        for ver, caddy in sorted(BINARIES.items()):
            with self.subTest(caddy=ver):
                servers = self._servers(caddy, CADDYFILE.read_text())
                self.assertTrue(servers, "the config produced no http servers")
                for name, srv in servers.items():
                    ah = srv.get("automatic_https") or {}
                    self.assertTrue(
                        ah.get("disable_redirects") or ah.get("disable"),
                        f"Caddy {ver}: server {name} leaves automatic HTTP->HTTPS "
                        "redirects on, so a rootless proxy tries to bind :80 and "
                        "dies with 'bind: permission denied' on Ubuntu 24.04")
                    for addr in srv.get("listen") or []:
                        self.assertFalse(str(addr).endswith(":80"),
                                         f"Caddy {ver}: {name} listens on {addr}")

    def test_cert_automation_survives_the_redirect_being_disabled(self):
        """`auto_https off` would also stop the local CA issuing our certificates —
        a worse failure that reads as a TLS bug. Only the redirect may be off."""
        if not NEWEST:
            self.skipTest("no caddy binary on this host")
        cfg = adapt(BINARIES[NEWEST], CADDYFILE.read_text())
        self.assertEqual(cfg.returncode, 0, cfg.stderr[-800:])
        parsed = json.loads(cfg.stdout)
        policies = ((parsed.get("apps", {}).get("tls", {}) or {}).get("automation")
                    or {}).get("policies") or []
        self.assertTrue(policies, "tls automation was disabled along with the redirects")
        subjects = {s for pol in policies for s in pol.get("subjects", [])}
        for want in ("localhost", "127.0.0.1", "192.168.50.41"):
            self.assertIn(want, subjects, f"{want} no longer gets a certificate")

    def test_gate_refuses_a_config_that_would_bind_80(self):
        """The installer-side half: wp_caddy_gate must reject a config whose servers
        still have redirects enabled, not just one that lost the log scrubbing."""
        if not OLDEST:
            self.skipTest("no caddy binary on this host")
        text = CADDYFILE.read_text()
        m = re.search(r"^\tauto_https disable_redirects$", text, re.M)
        self.assertIsNotNone(m, "the shipped Caddyfile lost its auto_https line")
        unfixed = text[:m.start()] + text[m.end():]
        tmp = pathlib.Path("/tmp") / f"wp-noautohttps-{os.getpid()}.Caddyfile"
        tmp.write_text(unfixed)
        try:
            script = (f'set -uo pipefail\nsource "{LIB}"\n'
                      f'export WP_LAN_IP=192.168.50.41 WP_ACCESS_LOG=/tmp/wp-test-access.log\n'
                      f'wp_caddy_gate "{BINARIES[OLDEST]}" "{tmp}"\n')
            r = subprocess.run(["bash", "-c", script], capture_output=True, text=True,
                               timeout=120)
            self.assertNotEqual(r.returncode, 0,
                                "a config that opens :80 passed the gate: a rootless "
                                "proxy would be started and then flap on the bind")
            self.assertIn("redirects", r.stdout + r.stderr)
            self.assertIn("Refusing to start", r.stdout + r.stderr)
        finally:
            tmp.unlink(missing_ok=True)

    @unittest.skipUnless(OLDEST, "no caddy binary on this host")
    def test_a_real_2_6_2_proxy_as_this_uid_opens_no_port_80(self):
        caddy = BINARIES[OLDEST]
        port, origin = free_port(), free_port()
        conf = pathlib.Path(tempfile.mkdtemp(prefix="wp80-conf-")) / "Caddyfile"
        conf.write_text(CADDYFILE.read_text()
                        .replace(":8443", f":{port}")
                        .replace("reverse_proxy 127.0.0.1:8090",
                                 f"reverse_proxy 127.0.0.1:{origin}"))
        root = conf.parent
        state = root / "state"
        env = dict(os.environ, HOME=str(root),
                   XDG_DATA_HOME=str(root / "data"),
                   XDG_CONFIG_HOME=str(root / "conf"),
                   XDG_STATE_HOME=str(state),
                   WP_ACCESS_LOG=str(state / "access.log"),
                   WP_LAN_IP="192.168.50.41")
        env.pop("WP_CADDY_BIN", None)
        origin_proc = subprocess.Popen(
            [sys.executable, "-c",
             "import http.server\n"
             "class H(http.server.BaseHTTPRequestHandler):\n"
             "    def do_GET(s):\n"
             "        s.send_response(200); s.send_header('content-length','2');"
             " s.end_headers(); s.wfile.write(b'ok')\n"
             "    def log_message(s,*a): pass\n"
             f"http.server.HTTPServer(('127.0.0.1',{origin}),H).serve_forever()\n"])
        log = open(root / "proxy.log", "wb")
        proc = None
        try:
            before = _listen_inodes(80)
            proc = subprocess.Popen([caddy, "run", "--config", str(conf),
                                     "--adapter", "caddyfile"],
                                    env=env, stdout=log, stderr=subprocess.STDOUT)
            code = "000"
            for _ in range(30):
                code = subprocess.run(["curl", "-sk", "-o", "/dev/null", "-w",
                                       "%{http_code}", "-m", "4",
                                       f"https://127.0.0.1:{port}/api/health"],
                                      capture_output=True, text=True).stdout
                if code == "200":
                    break
                time.sleep(1)
            log.flush()
            text = (root / "proxy.log").read_text()
            self.assertEqual(code, "200",
                             f"the proxy never served https on {port}:\n{text[-1200:]}")
            self.assertNotIn("enabling automatic HTTP->HTTPS redirects", text,
                             "Caddy announced a redirect server")
            self.assertFalse(_listen_inodes(80) & _socket_inodes(proc.pid),
                             f"caddy pid {proc.pid} bound :80 — that bind is what "
                             "fails with 'permission denied' for a rootless unit")
        finally:
            if proc:
                proc.terminate()
                try:
                    proc.wait(timeout=20)
                except subprocess.TimeoutExpired:
                    proc.kill()
            log.close()
            origin_proc.terminate()
            try:
                origin_proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                origin_proc.kill()
            shutil.rmtree(root, ignore_errors=True)


class TestPort80BindFailureIsFatal(unittest.TestCase):
    """A failed :80 bind does not merely lose the redirect: the proxy never starts.

    The container symptom is "TLS proxy: port 8543 failing", which looks unrelated to
    port 80. Stand-in for the EACCES: this sandbox has ip_unprivileged_port_start=0, so
    an unprivileged bind of :80 *works* — instead hold :80 with our own socket and get
    EADDRINUSE at the same point in Caddy's startup. Same code path (a http_server
    failed to listen), same consequence.
    """

    @unittest.skipUnless(OLDEST, "no caddy binary on this host")
    def _run_redirects_config(self, blocked: bool, fixed: bool = False):
        import socket
        port, origin = free_port(), free_port()
        root = pathlib.Path(tempfile.mkdtemp(prefix="wp80-fatal-"))
        conf = root / "Caddyfile"
        # the shipped template with ONLY the auto_https line removed
        text = CADDYFILE.read_text().replace(":8443", f":{port}")
        conf.write_text(text if fixed else
                        re.sub(r"^\tauto_https disable_redirects$", "", text, flags=re.M))
        origin_proc = subprocess.Popen(
            [sys.executable, "-c",
             "import http.server\n"
             "class H(http.server.BaseHTTPRequestHandler):\n"
             "    def do_GET(s):\n"
             "        s.send_response(200); s.send_header('content-length','2');"
             " s.end_headers(); s.wfile.write(b'ok')\n"
             "    def log_message(s,*a): pass\n"
             f"http.server.HTTPServer(('127.0.0.1',{origin}),H).serve_forever()\n"])
        blocker = None
        if blocked:
            blocker = socket.socket(socket.AF_INET6, socket.SOCK_STREAM)
            blocker.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            blocker.bind(("::", 80))
            blocker.listen(1)
        log = open(root / "proxy.log", "wb")
        proc = None
        try:
            proc = subprocess.Popen([BINARIES[OLDEST], "run", "--config", str(conf),
                                     "--adapter", "caddyfile"],
                                    env=dict(os.environ, HOME=str(root),
                                             XDG_DATA_HOME=str(root / "data"),
                                             XDG_CONFIG_HOME=str(root / "conf"),
                                             XDG_STATE_HOME=str(root / "state"),
                                             WP_ACCESS_LOG=str(root / "acc.log"),
                                             WP_LAN_IP="192.168.50.41"),
                                    stdout=log, stderr=subprocess.STDOUT)
            code = "000"
            for _ in range(12):
                code = subprocess.run(["curl", "-sk", "-o", "/dev/null",
                                       "-w", "%{http_code}", "-m", "3",
                                       f"https://127.0.0.1:{port}/api/health"],
                                      capture_output=True, text=True).stdout
                if code == "200":
                    break
                time.sleep(1)
            log.flush()
            return code, (root / "proxy.log").read_text(), proc.poll() is None
        finally:
            if proc and proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=15)
                except subprocess.TimeoutExpired:
                    proc.kill()
            log.close()
            origin_proc.terminate()
            try:
                origin_proc.wait(timeout=10)
            except subprocess.TimeoutExpired:
                origin_proc.kill()
            if blocker:
                blocker.close()
            shutil.rmtree(root, ignore_errors=True)

    def test_the_control_starts_when_80_is_free(self):
        """Non-vacuity for the simulation: with :80 available the redirects config
        runs fine, so any failure below is really about the bind."""
        code, log, _ = self._run_redirects_config(blocked=False)
        self.assertEqual(code, "200", log[-800:])
        self.assertIn("enabling automatic HTTP->HTTPS redirects", log)

    def test_a_proxy_that_cannot_bind_80_serves_nothing_on_its_real_port(self):
        code, log, _ = self._run_redirects_config(blocked=True)
        self.assertEqual(code, "000",
                         "the proxy served https even though its :80 redirect server "
                         "could not start — the premise of the port-80 fix is wrong")
        # Observed verbatim, with EADDRINUSE standing in for the EACCES an ordinary
        # uid gets on Ubuntu:
        #   Error: loading initial config: loading new config: http app module:
        #          start: listening on :80: listen tcp :80: bind: address already in use
        # The bind happens while the *whole* http app is loading, so the TLS server on
        # the real port never comes up: that is why a port-80 problem looks like
        # "port 8543 failing".
        self.assertRegex(
            log, r"listening on :80: listen tcp :80: bind: (address already in use"
                 r"|permission denied)",
            "no fatal :80 bind error in the log: " + log[-600:])

    def test_the_fixed_config_starts_even_with_80_occupied(self):
        """The payoff: with `auto_https disable_redirects` the proxy no longer cares
        what happens on :80, so a host that already owns port 80 (a web server, or an
        Ubuntu policy that forbids the bind outright) cannot take the dashboard down."""
        code, log, alive = self._run_redirects_config(
            blocked=True, fixed=True)
        self.assertEqual(code, "200", "the fixed config failed while :80 was held:\n" + log[-800:])
        self.assertNotIn("enabling automatic HTTP->HTTPS redirects", log)
        self.assertNotIn("listening on :80", log)
class TestCatchAllBindsAsPortNotHostname(unittest.TestCase):
    """The catch-all HTTPS site must bind the proxy *port*, not :443.

    A bare `{$WP_PROXY_PORT:8443}` site address is parsed by Caddy as a HOSTNAME
    (a site address without a port defaults to :443 for HTTPS). On a rootless
    install that means Caddy tries to bind :443 and dies with
    `listen tcp :443: bind: permission denied`. The fix is a leading colon:
    `:{$WP_PROXY_PORT:8443}` is a port-only site address, so Caddy binds the
    proxy port (8443 default, 8543 on Incus) and never :443 or :80.

    caddy is not installed on every host, so this test asserts the Caddyfile
    *text* (the structural fix) and, when a caddy binary IS available, also runs
    `caddy adapt` to confirm the config parses and the catch-all server binds the
    right port.
    """

    def test_catch_all_site_line_starts_with_a_colon(self):
        """The catch-all site address must be `:{$WP_PROXY_PORT:...}`, not a bare
        placeholder (which Caddy reads as a hostname -> :443)."""
        text = CADDYFILE.read_text()
        # Find the catch-all site block: it is the one whose comment block mentions
        # "Catch-all HTTPS site". The site line is the first non-comment line after
        # the closing `# ---` separator that follows that comment.
        lines = text.splitlines()
        catch_all_line = None
        for i, line in enumerate(lines):
            if "{$WP_PROXY_PORT:8443}" in line and not line.lstrip().startswith("#"):
                catch_all_line = line
                break
        self.assertIsNotNone(
            catch_all_line,
            "no site line containing {$WP_PROXY_PORT:8443} found in the Caddyfile")
        stripped = catch_all_line.strip()
        self.assertTrue(
            stripped.startswith(":"),
            f"catch-all site address must start with ':' (port-only), got: {stripped!r}")
        # It must NOT be a bare placeholder (hostname form).
        self.assertFalse(
            stripped.startswith("{$WP_PROXY_PORT"),
            f"catch-all site address is a bare placeholder (parsed as hostname -> :443): "
            f"{stripped!r}")

    def test_skip_install_trust_is_in_the_global_block(self):
        """Rootless Caddy must not try to write to the system trust store.

        Without `skip_install_trust` in the global options block, Caddy attempts
        to install its local CA into /etc/ssl/certs (or the system trust store)
        on startup. A rootless uid cannot write there, so the process fails with
        a permission error. The directive must appear inside the top-level `{ ... }`
        global options block (before the first site block)."""
        text = CADDYFILE.read_text()
        self.assertIn(
            "skip_install_trust", text,
            "skip_install_trust is missing from the Caddyfile — rootless Caddy "
            "will try to write to the system trust store and fail")
        # Verify it is inside the global block (the first `{ ... }` at the top level).
        # The global block starts with a `{` on its own line and ends with `}` on
        # its own line before the first site block.
        lines = text.splitlines()
        in_global = False
        found_in_global = False
        brace_depth = 0
        for line in lines:
            stripped = line.strip()
            if not in_global and stripped == "{":
                in_global = True
                brace_depth = 1
                continue
            if in_global:
                brace_depth += stripped.count("{") - stripped.count("}")
                if "skip_install_trust" in stripped:
                    found_in_global = True
                if brace_depth <= 0:
                    break
        self.assertTrue(
            found_in_global,
            "skip_install_trust must be inside the global options block "
            "(the top-level { ... } before the first site)")

    @unittest.skipUnless(BINARIES, "no caddy binary on this host")
    def test_caddy_adapt_binds_the_catch_all_on_the_proxy_port(self):
        """When caddy IS available, confirm the adapted JSON has the catch-all
        server on the proxy port, not :443."""
        caddy = BINARIES.get(NEWEST) or next(iter(BINARIES.values()))
        result = adapt(caddy, CADDYFILE.read_text())
        self.assertEqual(result.returncode, 0,
                         f"caddy adapt failed:\n{result.stderr[-800:]}")
        cfg = json.loads(result.stdout)
        servers = cfg.get("apps", {}).get("http", {}).get("servers", {})
        # The catch-all server should have a listen address that is a port
        # (starts with ":") and contains the proxy port (8443 default).
        catch_all_found = False
        for name, srv in servers.items():
            listen = srv.get("listen", [])
            for addr in listen:
                if addr.startswith(":8443") or addr.startswith(":{$WP_PROXY_PORT"):
                    catch_all_found = True
                    # Must NOT be :443
                    self.assertNotIn(":443", addr,
                                     f"catch-all server {name} binds :443 (hostname form): {addr}")
        self.assertTrue(
            catch_all_found,
            f"no server in the adapted config binds :8443 (the proxy port). "
            f"Servers: {list(servers.keys())}")
