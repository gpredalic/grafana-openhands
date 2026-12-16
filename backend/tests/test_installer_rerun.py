"""Rootless installer re-run guards.

Two failures found while auditing deployment readiness, both silent:

1. `stack.env` was rewritten from built-in defaults unless the flags were passed
   again. Install with `--proxy-port 8741 --collector-port 8742`, re-run bare,
   and stack.env said 8443/8090 while the generated Caddyfile on disk and the
   running proxy stayed on 8741. `WP_CADDY_BIN` was dropped too, which made the
   *next* bare run report "no caddy binary found" and skip the proxy step
   entirely — a healthy stack left unconfigured. Same class of bug as copying a
   developer's SQLite DB over a live one: an install quietly discarding operator
   state that its own file records.

2. A Caddyfile change never reaches a running proxy. The shipped config turns
   Caddy's admin endpoint off (so a second Caddy cannot fight the first over
   :2019), which means there is no reload, and `start` on an already-running
   proxy is a no-op. A fixed or edited config sits on disk while the live process
   serves the old one — measured on a running stack: the token-log scrubbing was
   in the file (2 filter blocks) and absent from the process, which still wrote
   raw `X-Node-Token` values to its stderr log.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import os
import pathlib
import re
import shutil
import subprocess
import tempfile
import time
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
INSTALLER = REPO / "deploy" / "install-user.sh"


def _free_ports() -> tuple:
    import socket
    out = []
    for _ in range(2):
        s = socket.socket()
        s.bind(("127.0.0.1", 0))
        out.append(s.getsockname()[1])
        s.close()
    return tuple(out)


def caddy_binary() -> str | None:
    for cand in (os.environ.get("WP_CADDY_BIN"), "/tmp/caddy",
                 shutil.which("caddy")):
        if cand and os.access(cand, os.X_OK):
            return cand
    return None


def frontend_built() -> bool:
    """True once `frontend/dist` exists.

    install-user.sh copies the built SPA into the install prefix and **exits 1**
    when the directory is missing ("frontend/dist is not built — the dashboard
    would 404"), so any test that actually runs the installer needs the bundle.
    A clean clone has no build step, so those tests skip rather than error; a
    working checkout that has run `./run.sh build` (or `npm run build` in
    frontend/) has it and runs them for real. `frontend/dist` is a gitignored
    build artifact and is never committed.
    """
    return (REPO / "frontend" / "dist").is_dir()


class InstallerFixture:
    """A throwaway HOME for the installer, with the stack it starts cleaned up."""

    def __init__(self):
        # The installer refuses a busy port, and tests must not fight each other
        # (or a developer's own stack) for one.
        self.proxy_port, self.collector_port = _free_ports()
        self.home = pathlib.Path(tempfile.mkdtemp(prefix="wp-rerun-"))
        self.conf = self.home / ".config/workstation-pulse"
        self.state = self.home / ".local/state/workstation-pulse"
        self.prefix = self.home / ".local/share/workstation-pulse"

    def install(self, *extra: str) -> subprocess.CompletedProcess:
        env = dict(os.environ, HOME=str(self.home))
        cb = caddy_binary()
        if cb:
            env["WP_CADDY_BIN"] = cb
        return subprocess.run(["bash", str(INSTALLER), *extra], env=env,
                              capture_output=True, text=True, timeout=300)

    def stack_env(self) -> str:
        return (self.conf / "stack.env").read_text()

    def caddyfile(self) -> str:
        return (self.conf / "Caddyfile").read_text()

    def close(self):
        # The installer starts collector/proxy under this HOME; stop them so a
        # test run cannot leave processes bound to the sandbox's ports.
        for name in ("collector", "proxy", "agent"):
            pidfile = self.state / f"{name}.pid"
            try:
                pid = int(pidfile.read_text().strip())
            except (OSError, ValueError):
                continue
            try:
                os.kill(pid, 15)
            except (ProcessLookupError, PermissionError):
                pass
        shutil.rmtree(self.home, ignore_errors=True)


class TestBareRerunKeepsRecordedSettings(unittest.TestCase):
    """`./deploy/install-user.sh` twice must be a no-op, not a reset."""

    @classmethod
    def setUpClass(cls):
        if not caddy_binary():
            raise unittest.SkipTest("no caddy binary (set WP_CADDY_BIN) to exercise the proxy step")
        if not frontend_built():
            raise unittest.SkipTest("frontend/dist is not built — install-user.sh exits 1 "
                                    "without the SPA bundle; run `./run.sh build` first")
        cls.fx = InstallerFixture()
        cls.P = cls.fx.proxy_port
        cls.C = cls.fx.collector_port
        cls.first = cls.fx.install("--proxy-port", str(cls.P), "--collector-port", str(cls.C),
                                   "--lan-ip", "172.20.0.2")
        cls.second = cls.fx.install()          # bare: no flags, no recorded env

    @classmethod
    def tearDownClass(cls):
        if getattr(cls, "fx", None):
            cls.fx.close()

    def test_first_run_succeeded(self):
        self.assertEqual(self.first.returncode, 0,
                         self.first.stdout[-1500] + self.first.stderr[-800])

    def test_bare_rerun_succeeded_without_losing_caddy(self):
        self.assertEqual(self.second.returncode, 0,
                         self.second.stdout[-1500] + self.second.stderr[-800])
        # the symptom of the dropped WP_CADDY_BIN: the proxy step is skipped
        self.assertNotIn("no caddy binary found", self.second.stdout,
                         "a bare re-run could not find the caddy binary the first "
                         "run recorded, so it silently installed the collector only")

    def test_recorded_ports_survive(self):
        env = self.fx.stack_env()
        self.assertIn(f"WP_PROXY_PORT={self.P}", env,
                      "a bare re-run reset the proxy port to the built-in 8443")
        self.assertIn(f"WP_COLLECTOR_PORT={self.C}", env,
                      "a bare re-run reset the collector port to the built-in 8090")

    def test_generated_caddyfile_still_serves_the_recorded_port(self):
        cf = self.fx.caddyfile()
        self.assertIn(f"localhost:{self.P}", cf)
        self.assertNotIn("localhost:8443", cf,
                         "the generated config drifted back to the default port")

    def test_no_duplicate_caddy_bin_lines(self):
        """stack.env is appended to after being rewritten; it must stay single-valued."""
        self.assertEqual(self.fx.stack_env().count("WP_CADDY_BIN"), 1,
                         "stack.env accumulated duplicate WP_CADDY_BIN lines")

    def test_third_run_changes_nothing_it_shouldnt(self):
        before = (self.fx.stack_env(), self.fx.caddyfile())
        third = self.fx.install()
        self.assertEqual(third.returncode, 0, third.stdout[-800] + third.stderr[-500])
        self.assertEqual((self.fx.stack_env(), self.fx.caddyfile()), before,
                         "a re-run that changed nothing still rewrote installer state")


class TestExplicitFlagsStillWin(unittest.TestCase):
    def setUp(self):
        if not caddy_binary():
            self.skipTest("no caddy binary (set WP_CADDY_BIN)")
        if not frontend_built():
            self.skipTest("frontend/dist is not built — install-user.sh exits 1 "
                          "without the SPA bundle; run `./run.sh build` first")
        self.fx = InstallerFixture()

    def tearDown(self):
        if getattr(self, "fx", None):
            self.fx.close()

    def test_proxy_port_flag_overrides_the_recorded_value(self):
        a = self.fx.install("--proxy-port", str(self.fx.proxy_port),
                            "--collector-port", str(self.fx.collector_port),
                            "--lan-ip", "172.20.0.2")
        self.assertEqual(a.returncode, 0, a.stdout[-800] + a.stderr[-500])
        newp = _free_ports()[0]
        b = self.fx.install("--proxy-port", str(newp))
        self.assertEqual(b.returncode, 0, b.stdout[-800] + b.stderr[-500])
        env = self.fx.stack_env()
        self.assertIn(f"WP_PROXY_PORT={newp}", env, "an explicit --proxy-port was ignored")
        self.assertIn(f"WP_COLLECTOR_PORT={self.fx.collector_port}", env,
                      "an unrelated flag reset a port that was not named")


class TestProxyConfigStalenessCheck(unittest.TestCase):
    """The installer must notice a running proxy that predates its config file."""

    def _fn_source(self) -> str:
        src = INSTALLER.read_text()
        m = re.search(r"^proxy_config_is_stale\(\) \{.*?^\}$", src, re.M | re.S)
        self.assertIsNotNone(m, "install-user.sh has no proxy_config_is_stale() helper")
        return m.group(0)

    def _run(self, cf: pathlib.Path, pid: int) -> int:
        script = (f'set -uo pipefail\nCONF="{cf.parent}"\nSTATE="{cf.parent}/state"\n'
                  f'have_user_systemd=0\n{self._fn_source()}\nproxy_config_is_stale\n')
        target = cf.parent / "probe.sh"
        target.write_text(script)
        # the helper reads $CONF/Caddyfile and $STATE/proxy.pid
        (cf.parent / "state").mkdir(exist_ok=True)
        (cf.parent / "state" / "proxy.pid").write_text(str(pid))
        return subprocess.run(["bash", str(target)], capture_output=True, text=True).returncode

    def test_stale_when_the_file_is_newer_than_the_process(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = pathlib.Path(tmp)
            (d / "Caddyfile").write_text("x\n")
            proc = subprocess.Popen(["sleep", "30"])
            try:
                # the helper allows a 1 s slop between the two clocks
                time.sleep(2)
                future = time.time() + 60
                os.utime(d / "Caddyfile", (future, future))
                rc = self._run(d / "Caddyfile", proc.pid)
                self.assertEqual(rc, 0,
                                 "a Caddyfile newer than the running proxy must read as stale")
                # move the file's mtime before the process start: now it is applied
                old = time.time() - 3600
                os.utime(d / "Caddyfile", (old, old))
                rc = self._run(d / "Caddyfile", proc.pid)
                self.assertEqual(rc, 1,
                                 "a proxy started after its config must not be restarted")
            finally:
                proc.kill()

    def test_not_stale_when_no_proxy_is_running(self):
        with tempfile.TemporaryDirectory() as tmp:
            d = pathlib.Path(tmp)
            (d / "Caddyfile").write_text("x\n")
            dead = subprocess.Popen(["true"])
            dead.wait()
            rc = self._run(d / "Caddyfile", dead.pid)
            self.assertEqual(rc, 1, "a dead pid must not trigger a restart")

    def test_the_gate_is_not_a_status_pipeline(self):
        """`cmd | grep -q` under `set -o pipefail` yields 141 (SIGPIPE), not 0.

        grep -q exits at the first match; the writer then dies, and the pipeline
        status is 141 — so an `if status | grep -q running && stale` guard reads
        false and the stale proxy is never restarted. The check must stand alone.
        """
        src = INSTALLER.read_text()
        for m in re.finditer(r"if ([^\n]*(?:\\\n[ \t]*)*[^\n]*); then", src):
            cond = m.group(1)
            if "proxy_config_is_stale" in cond:
                self.assertNotIn("|", cond,
                                 "the staleness gate must not depend on a pipeline: "
                                 "grep -q + pipefail makes it silently always-false")
        # and it must be used by both runtimes (systemd and nohup), not one
        self.assertGreaterEqual(src.count("proxy_config_is_stale"), 3,
                                "only one start path checks for a stale proxy config")


class TestSystemInstallerReRun(unittest.TestCase):
    """`sudo ./deploy/install.sh` twice must not move a live origin.

    install.sh bakes the ports into artifacts it writes itself (the collector
    unit's `--port`, the Caddyfile site line, the nginx `listen`), so a bare
    re-run after `--proxy-port 9443 --collector-port 8190` regenerated all three
    back to 8443/8090 and reloaded Caddy — silently moving the origin every LAN
    client, host agent and Canvas App is already pointing at. It now reads the
    installed artifacts back. The full installer needs root and /etc, so this
    exercises its own extraction block verbatim with the absolute paths retarget
    at a temp tree.
    """

    INSTALLER = REPO / "deploy" / "install.sh"

    def _inherit_block(self) -> str:
        src = self.INSTALLER.read_text()
        m = re.search(r"^# Inherit the ports a previous run installed\..*?^\nSUDO=\"\"",
                      src, re.M | re.S)
        self.assertIsNotNone(m, "install.sh has no recorded-port inheritance block")
        return m.group(0)[:-len('\nSUDO=""')]

    def _run_block(self, root: pathlib.Path, proxy_port: int | None,
                   collector_port: int | None) -> tuple:
        """Run the block with /etc paths pointed at `root`."""
        block = self._inherit_block().replace("/etc", str(root))
        script = root / "probe.sh"
        script.write_text(
            f"set -uo pipefail\nPROXY_PORT=8443\nCOLLECTOR_PORT=8090\n"
            f"PROXY_PORT_SET={0 if proxy_port is None else 1}\n"
            f"COLLECTOR_PORT_SET={0 if collector_port is None else 1}\n"
            f"[[ $PROXY_PORT_SET -eq 1 ]] && PROXY_PORT={proxy_port}\n"
            f"[[ $COLLECTOR_PORT_SET -eq 1 ]] && COLLECTOR_PORT={collector_port}\n"
            f"{block}\nprintf '%s %s\\n' \"$PROXY_PORT\" \"$COLLECTOR_PORT\"\n")
        r = subprocess.run(["bash", str(script)], capture_output=True, text=True, timeout=30)
        self.assertEqual(r.returncode, 0, r.stderr)
        return tuple(int(x) for x in r.stdout.split()[-2:])

    def _install_artifacts(self, root: pathlib.Path, proxy: int, collector: int,
                           flavour: str):
        """Produce the artifacts install.sh writes, using its own rewrites."""
        (root / "systemd/system").mkdir(parents=True, exist_ok=True)
        (root / "caddy").mkdir(parents=True, exist_ok=True)
        unit = (REPO / "deploy/workstation-pulse.service").read_text()
        if collector != 8090:
            unit = unit.replace("--port 8090", f"--port {collector}")
            unit = unit.replace("Environment=WP_PORT=8090", f"Environment=WP_PORT={collector}")
        (root / "systemd/system/workstation-pulse.service").write_text(unit)
        cf = (REPO / "deploy/reverse-proxy/Caddyfile").read_text()
        if flavour == "caddy":
            if proxy != 8443:
                cf = cf.replace(":8443", f":{proxy}")
            (root / "caddy/workstation-pulse.caddyfile").write_text(cf)
        else:
            site = (root / "nginx/sites-enabled")
            site.mkdir(parents=True, exist_ok=True)
            ng = (REPO / "deploy/reverse-proxy/nginx.conf").read_text()
            if proxy != 8443:
                ng = ng.replace("listen 8443 ssl", f"listen {proxy} ssl")
            (site / "workstation-pulse.conf").write_text(ng)

    def test_caddy_ports_are_inherited_on_a_bare_rerun(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._install_artifacts(root, 9443, 8190, "caddy")
            self.assertEqual(self._run_block(root, None, None), (9443, 8190),
                             "a bare re-run of install.sh reverted recorded ports")

    def test_nginx_ports_are_inherited_on_a_bare_rerun(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._install_artifacts(root, 9443, 8190, "nginx")
            self.assertEqual(self._run_block(root, None, None), (9443, 8190),
                             "the nginx site's listen port is not read back")

    def test_explicit_flags_still_win(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._install_artifacts(root, 9443, 8190, "caddy")
            self.assertEqual(self._run_block(root, 9500, None), (9500, 8190))

    def test_a_default_install_stays_default(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = pathlib.Path(tmp)
            self._install_artifacts(root, 8443, 8090, "caddy")
            self.assertEqual(self._run_block(root, None, None), (8443, 8090))

    def test_both_installers_agree_on_inheriting(self):
        """The rootless fix must not be left on one installer only."""
        for name in ("install.sh", "install-user.sh"):
            text = (REPO / "deploy" / name).read_text()
            self.assertIn("keeping the recorded", text,
                          f"{name} does not say out loud what it inherited")
            self.assertIn("keeping the recorded LAN address", text,
                          f"{name} re-detects WP_LAN_IP on every re-run")


class TestFirstInstallHealthProbe(unittest.TestCase):
    """A cold first start must not be reported as a broken stack.

    install-user.sh starts Caddy, sleeps a fixed 3 s, then probes `GET /api/health`.
    With an empty state dir Caddy has to mint its local CA and one certificate per
    site name before the handshake succeeds; measured on a fresh throwaway HOME the
    installer printed

        [install-user] https://localhost:8958/api/health -> HTTP 000000
        [install-user] the stack is not answering through ... yet.

    for a stack that answered 200 a moment later. `000000` is the other half of the
    bug: `curl -w '%{http_code}'` already prints 000 on failure, so the old
    trailing `|| echo 000` appended a second code, giving a status no HTTP response
    has. Both installers now retry before reporting.

    The block under test is the installer's own probe + report, sliced by line
    anchors and run against a stubbed curl that answers on the 4th try.
    """

    @staticmethod
    def _probe_block(installer: pathlib.Path) -> str:
        lines = installer.read_text().splitlines()
        si = next((i for i, ln in enumerate(lines)
                   if ln in ('code=""', 'code="000"')), None)
        if si is None:
            raise AssertionError(
                f"{installer.name} has no `code=` health probe to inspect — if the probe "
                "moved, this guard must follow it: a single-shot probe after a fixed sleep "
                "misreports a cold Caddy start (fresh CA, per-name certs) as a dead stack")
        ei = next((i for i in range(si + 1, len(lines)) if lines[i] == "fi"), None)
        if ei is None:
            raise AssertionError(f"{installer.name}: no closing fi after the health probe")
        block = "\n".join(lines[si:ei + 1])
        assert "-> HTTP $code" in block, f"{installer.name}: probe block has no status report"
        return block

    def test_probe_retries_and_prints_one_code(self):
        for name in ("install-user.sh", "install.sh"):
            with self.subTest(installer=name):
                block = self._probe_block(REPO / "deploy" / name)
                code_lines = "\n".join(ln for ln in block.splitlines()
                                       if not ln.strip().startswith("#"))
                self.assertRegex(
                    code_lines, r"for _ in \$\(seq 1 \d+\); do",
                    f"{name} probes /api/health once: a proxy that needs a moment to "
                    "finish minting certificates reads as a failed install")
                self.assertNotIn("|| echo 000", code_lines,
                                 "curl's own failure code is already 000; the trailing "
                                 "`|| echo 000` concatenates a second one into the report")
                # The probe runs inside `$( )`, so a counter must live in a file:
                # a variable would only ever be incremented in the subshell.
                script = ('set -uo pipefail\nrm -f /tmp/wp-probe-count\n'
                          'base="http://127.0.0.1:1"\n'
                          'UPSTREAM="http://127.0.0.1:1"\nFLAVOUR=caddy\n'
                          'log(){ echo "[t] $*"; }\n'
                          'curl(){ echo "$(cat /tmp/wp-probe-count)" > /dev/null; '
                          'n=$(($(cat /tmp/wp-probe-count)+1)); echo $n > /tmp/wp-probe-count; '
                          'if [[ $n -ge 4 ]]; then echo 200; else echo 000; fi; }\n'
                          'sleep(){ :; }\n'
                          f'{block}\necho "PROBES=$(cat /tmp/wp-probe-count)"\n')
                r = subprocess.run(["bash", "-c", script], capture_output=True,
                                   text=True, timeout=60)
                self.assertEqual(r.returncode, 0, r.stderr[-400:])
                self.assertIn("HTTP 200", r.stdout,
                              f"{name} gave up on a stack that answered on probe 4")
                self.assertNotIn("HTTP 000000", r.stdout)
                self.assertIn("PROBES=4", r.stdout,
                              "the loop must stop as soon as the origin answers")

    def test_a_dead_stack_still_reports_failure(self):
        block = self._probe_block(REPO / "deploy" / "install-user.sh")
        script = ('set -uo pipefail\nbase="http://127.0.0.1:1"\nlog(){ echo "[t] $*"; }\n'
                  "curl(){ echo 000; }\nsleep(){ :; }\n"
                  f'{block}\n')
        r = subprocess.run(["bash", "-c", script], capture_output=True, text=True, timeout=60)
        self.assertIn("HTTP 000", r.stdout)
        self.assertIn("not answering", r.stdout + r.stderr,
                      "a genuinely dead stack must still be reported as such")


if __name__ == "__main__":
    unittest.main()


class TestUnitLanIpSed(unittest.TestCase):
    """The `Environment=WP_LAN_IP` edit of the proxy unit must survive its arguments.

    It used to read

        sed -i "s#^\\(#\\)\\?Environment=WP_LAN_IP=.*#Environment=WP_LAN_IP=$lan#" …

    which is not a valid s command: the pattern contains the `#` delimiter, so sed ends
    the command at the third `#` and dies with
    `sed: -e expression #1, char 36: unknown option to 's'`. install-user.sh runs
    without `set -e`, so the install continued: the generated Caddyfile and the issued
    certificate had this run's address, while the *unit* kept the template's commented
    example — the running proxy then served a different address than the installer had
    audited, and https to the LAN IP failed name verification with nothing to explain it.

    These run the installer's own block, so a re-drafted command is still covered.
    """

    UNIT = REPO / "deploy" / "user" / "workstation-pulse-proxy.service"

    def _block(self) -> str:
        lines = INSTALLER.read_text().splitlines()
        si = next((i for i, ln in enumerate(lines)
                   if ln == '    if [[ -n "$lan" ]]; then'), None)
        self.assertIsNotNone(
            si, "install-user.sh no longer has a `if [[ -n \"$lan\" ]]` unit block; "
                "if that moved, this guard must follow it — the failure class is a "
                "sed that errors and a unit that silently keeps the old address")
        ei = next(i for i in range(si + 1, len(lines)) if lines[i] == "    fi")
        return "\n".join(lines[si:ei + 1])

    def _run(self, lan: str, unit_text: str | None = None):
        with tempfile.TemporaryDirectory() as td:
            unit = pathlib.Path(td) / "workstation-pulse-proxy.service"
            unit.write_text(self.UNIT.read_text() if unit_text is None else unit_text)
            script = (f'set -uo pipefail\nlan="{lan}"\nproxy_unit="{unit}"\n'
                      'log(){ echo "[t] $*"; }\n' + self._block() + "\nexit 0\n")
            r = subprocess.run(["bash", "-c", script], capture_output=True,
                               text=True, timeout=60)
            return r, unit.read_text()

    def test_no_sed_expression_nests_its_own_delimiter_in_the_pattern(self):
        """Structural guard, independent of what this run's `$lan` happens to be."""
        bad = []
        for ln in INSTALLER.read_text().splitlines():
            for m in re.finditer(r'sed -i "s([#|])(.*?)\1(.*?)"', ln):
                delim, pattern = m.group(1), m.group(2)
                if delim == "#" and "#" in pattern:
                    bad.append(ln.strip())
        self.assertEqual(bad, [],
                         "a `#`-delimited sed whose pattern contains `#` terminates the "
                         "s command early: " + "; ".join(bad))

    def test_commented_example_is_replaced_for_real_addresses(self):
        for lan in ("192.168.50.41", "172.20.0.2", "192.168.1.5"):
            with self.subTest(lan=lan):
                r, unit = self._run(lan)
                self.assertEqual(r.returncode, 0, r.stderr[-400:])
                self.assertNotIn("unknown option", r.stdout + r.stderr,
                                 "sed rejected its own expression — the installer would "
                                 "print an error and leave the unit pointing at the "
                                 "previous address")
                self.assertIn(f"Environment=WP_LAN_IP={lan}", unit)
                self.assertNotIn("#Environment=WP_LAN_IP=", unit,
                                 "the commented example survived, so systemd starts the "
                                 "proxy without the address the Caddyfile was generated for")

    def test_adversarial_values_survive_the_substitution(self):
        """The failure class is an argument that breaks the expression, so feed the
        values that do: a `#`, a `/`, a `&` (special in the replacement), a `|`,
        spaces, and a value with `\\`."""
        for lan in ("192.168.50.41", "10/34", "a&b", "1.2.3.4#x", "x|y", " 10.0.0.1 "):
            with self.subTest(lan=lan):
                r, unit = self._run(lan)
                self.assertEqual(r.returncode, 0, r.stderr[-400:])
                self.assertNotIn("unknown option", r.stdout + r.stderr)
                got = re.search(r"^Environment=WP_LAN_IP=(.*)$", unit, re.M)
                self.assertIsNotNone(got, f"{lan!r} produced no assignment")
                self.assertEqual(got.group(1), lan,
                                 f"sed mangled the value {lan!r} -> {got.group(1)!r}")

    def test_an_existing_value_is_replaced_not_duplicated(self):
        seeded = self.UNIT.read_text().replace(
            "#Environment=WP_LAN_IP=192.168.50.41", "Environment=WP_LAN_IP=10.0.0.1")
        r, unit = self._run("192.168.50.41", seeded)
        self.assertEqual(r.returncode, 0, r.stderr[-400:])
        self.assertEqual(len(re.findall(r"^Environment=WP_LAN_IP=", unit, re.M)), 1,
                         "two assignments: systemd keeps the last one, and the operator "
                         "cannot tell which address the proxy serves")
        self.assertNotIn("10.0.0.1", unit)

    def test_a_line_an_earlier_run_deleted_is_restored_inside_service(self):
        """A no-address run deletes the line (it must, or `WP_LAN_IP=` empty breaks
        `default_sni {$WP_LAN_IP:127.0.0.1}`); the next run has to add it back in the
        right section."""
        stripped = "\n".join(ln for ln in self.UNIT.read_text().splitlines()
                             if not re.match(r"^#?Environment=WP_LAN_IP=", ln))
        r, unit = self._run("192.168.50.41", stripped)
        self.assertEqual(r.returncode, 0, r.stdout[-600:] + r.stderr[-400:])
        lines = unit.splitlines()
        at = next((i for i, ln in enumerate(lines)
                   if ln.startswith("Environment=WP_LAN_IP=")), None)
        self.assertIsNotNone(at, "the address was never restored")
        section = next(ln for ln in reversed(lines[:at]) if ln.startswith("["))
        self.assertEqual(section, "[Service]",
                         f"WP_LAN_IP was appended under {section}; a key outside "
                         "[Service] is not the environment the proxy starts with")

    def test_no_address_leaves_no_directive_at_all(self):
        r, unit = self._run("")
        self.assertEqual(r.returncode, 0, r.stderr[-400:])
        self.assertNotIn("Environment=WP_LAN_IP=", unit,
                         "a leftover empty assignment breaks "
                         "`default_sni {$WP_LAN_IP:127.0.0.1}` at parse time")

    def test_rendered_unit_still_loads_under_systemd(self):
        """The point of the block is a unit systemd can start with the right env.
        Syntax/paths only — there is no systemd user manager in this sandbox."""
        analyze = shutil.which("systemd-analyze")
        if not analyze:
            self.skipTest("no systemd-analyze on this host")
        with tempfile.TemporaryDirectory() as td:
            tmp = pathlib.Path(td)
            # create the paths the unit names, so a clean verify means what it says
            for sub in ("bin/caddy", ".local/share/workstation-pulse/venv/bin/python"):
                f = tmp / sub
                f.parent.mkdir(parents=True, exist_ok=True)
                f.write_text("#!/bin/sh\nexit 0\n")
                f.chmod(0o755)
            rendered = self.UNIT.read_text().replace("%h", td).replace(
                "ExecStart=/usr/bin/env caddy ", f"ExecStart={tmp}/bin/caddy ")
            r, unit = self._run("192.168.50.41", rendered)
            self.assertEqual(r.returncode, 0, r.stderr[-400:])
            (tmp / "workstation-pulse-proxy.service").write_text(unit)
            out = subprocess.run([analyze, "verify",
                                  str(tmp / "workstation-pulse-proxy.service")],
                                 capture_output=True, text=True, timeout=60)
            self.assertEqual((out.stdout + out.stderr).strip(), "",
                             f"systemd-analyze rejected the rendered unit: "
                             f"{(out.stdout + out.stderr)[:400]}")
            self.assertIn("Environment=WP_LAN_IP=192.168.50.41", unit)
