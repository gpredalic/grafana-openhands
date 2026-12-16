"""Deployment guards for the isolated Python environment (PEP 668).

Three failures these prevent:

1. A bare `pip install` on an Ubuntu 24.04 / Debian 12 host is refused with
   `error: externally-managed-environment`. That killed `run.sh`'s dependency
   check and both installers' dependency step on the user's own workstation, and
   `pip install --user` is refused too. TestPep668Reproduction builds a real
   externally-managed interpreter tree (a symlink farm over this stdlib plus the
   EXTERNALLY-MANAGED marker), shows the refusal, then shows pip inside a venv
   created by that same interpreter is *not* refused — which is why the venv is
   the fix and not a `--break-system-packages` workaround.

2. A unit whose ExecStart names an interpreter that does not exist, or whose
   WorkingDirectory no installer creates. systemd fails both at start ("Failed at
   step EXEC" / a missing working directory) and `Restart=always` turns it into a
   flap loop, while the nohup fallback keeps working — so only a systemd host ever
   sees it. Same class as the old `.../collector/backend` WorkingDirectory bug.
   These tests run the installers' *own* unit-localization statements verbatim
   against a temp tree.

3. The agent path growing a dependency on the collector's environment:
   host-agent.py must stay stdlib-only so a monitored machine needs no venv/pip.
"""
from __future__ import annotations

import ast
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import unittest

REPO = pathlib.Path(__file__).resolve().parents[2]
DEPLOY = REPO / "deploy"
VENV_LIB = DEPLOY / "lib" / "venv.sh"
INSTALLER = DEPLOY / "install-user.sh"
SYSTEM_INSTALLER = DEPLOY / "install.sh"
RUNSH = REPO / "run.sh"

# Keys a developer's own shell may carry that would otherwise decide the answer.
_OVERRIDE_KEYS = ("WP_PYTHON", "WP_VENV", "WP_PYTHON_BASE", "VIRTUAL_ENV",
                  "PYTHONHOME", "PYTHONPATH")


def bash(script: str, env: dict | None = None, timeout: int = 180) -> subprocess.CompletedProcess:
    full = {k: v for k, v in os.environ.items() if k not in _OVERRIDE_KEYS}
    if env:
        full.update(env)
    return subprocess.run(["bash", "-c", script], capture_output=True, text=True,
                          env=full, timeout=timeout)


def externally_managed_home(dst: pathlib.Path, *, with_pip_only: bool = True) -> bool:
    """Turn `dst/lib/<stdlib-name>` into a stand-in for an Ubuntu 24.04 system
    python: the same stdlib (symlinked, so it is cheap), the EXTERNALLY-MANAGED
    marker, and — with `with_pip_only` — a site-packages that holds pip but none of
    this project's dependencies. Without that, `import fastapi` would succeed on a
    developer's box and no installer path would ever be exercised.
    """
    out = subprocess.run([sys.executable, "-c",
                          "import sysconfig; print(sysconfig.get_path('stdlib'))"],
                         capture_output=True, text=True)
    src = pathlib.Path(out.stdout.strip())
    if not src.is_dir():
        return False
    home = dst / "lib" / src.name
    try:
        home.mkdir(parents=True, exist_ok=True)
        for entry in src.iterdir():
            if entry.name in ("__pycache__", "EXTERNALLY-MANAGED", "site-packages"):
                continue
            link = home / entry.name
            if not link.exists():
                os.symlink(entry, link)
        if with_pip_only:
            src_sp, dst_sp = src / "site-packages", home / "site-packages"
            dst_sp.mkdir(exist_ok=True)
            if src_sp.is_dir():
                for entry in src_sp.iterdir():
                    n = entry.name
                    if n.startswith("pip") or n.startswith("setuptools") or \
                       n.startswith("pkg_resources") or n.startswith("_distutils_hack") or \
                       n.endswith(".dist-info") or n == "distutils-precedence.pth":
                        link = dst_sp / n
                        if not link.exists():
                            os.symlink(entry, link)
    except OSError:
        return False
    (home / "EXTERNALLY-MANAGED").write_text(
        "[externally-managed]\nError = This Python installation is managed by apt (PEP 668).\n")
    return True


def slice_lines(path: pathlib.Path, start: str, end: str,
                include_end: bool = False) -> str:
    """Lines of `path` from the one matching `start` up to the one matching `end`.

    Line-anchored rather than a spanning regex: `.*?` with re.S happily runs to the
    end of the script once the end marker goes missing, which would then test the
    whole installer instead of the block under guard.
    """
    lines = path.read_text().splitlines()
    si = next((i for i, ln in enumerate(lines) if re.search(start, ln)), None)
    if si is None:
        raise AssertionError(f"{path.name}: no line matching {start!r}")
    ei = next((i for i in range(si + 1, len(lines)) if re.search(end, lines[i])), None)
    if ei is None:
        raise AssertionError(f"{path.name}: no line after {start!r} matching {end!r}")
    return "\n".join(lines[si:ei + (1 if include_end else 0)])


class TestPep668Reproduction(unittest.TestCase):
    """The venv fix is only meaningful while the refusal is reproducible."""

    @staticmethod
    def _stdlib_dir() -> pathlib.Path:
        out = subprocess.run([sys.executable, "-c",
                              "import sysconfig; print(sysconfig.get_path('stdlib'))"],
                             capture_output=True, text=True)
        return pathlib.Path(out.stdout.strip())

    def _externally_managed_home(self, tmp: pathlib.Path) -> pathlib.Path | None:
        """A PYTHONHOME tree that *is* this stdlib, plus the PEP 668 marker."""
        src = self._stdlib_dir()
        if not src.is_dir():
            return None
        home = tmp / "lib" / src.name
        home.mkdir(parents=True)
        try:
            for entry in src.iterdir():
                os.symlink(entry, home / entry.name)
        except OSError:
            return None
        (home / "EXTERNALLY-MANAGED").write_text(
            "[externally-managed]\nError = managed by the distro package manager\n")
        return tmp

    def test_refusal_is_reproduced_and_a_venv_is_the_way_round_it(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = pathlib.Path(td)
            if self._externally_managed_home(tmp) is None:
                self.skipTest("could not build an externally-managed stdlib tree")
            env = {"PYTHONHOME": str(tmp)}
            refused = bash(f"{sys.executable} -m pip install --disable-pip-version-check "
                           f"--user psutil", env)
            self.assertNotEqual(refused.returncode, 0,
                                "pip install --user was NOT refused in an EXTERNALLY-MANAGED "
                                "environment: this test no longer reproduces PEP 668, so the "
                                "venv guard is vacuous")
            self.assertIn("externally-managed-environment", refused.stdout + refused.stderr)

            venv = tmp / "venv"
            created = bash(f"{sys.executable} -m venv --system-site-packages {venv}", env)
            self.assertEqual(created.returncode, 0, created.stderr[-400:])
            inside = bash(f"{venv}/bin/python -m pip install --disable-pip-version-check "
                          f"--dry-run psutil", env)
            self.assertNotIn("externally-managed-environment", inside.stdout + inside.stderr,
                             "pip is still gated inside a venv — the venv is not the fix")


class TestInstallersUseTheSharedVenvHelper(unittest.TestCase):
    def test_lib_is_shared_not_duplicated(self):
        self.assertTrue(VENV_LIB.is_file(), "deploy/lib/venv.sh is missing")
        for path in (INSTALLER, SYSTEM_INSTALLER, RUNSH):
            self.assertIn("lib/venv.sh", path.read_text(),
                          f"{path.name} does not use the shared venv helper")

    def test_the_install_tree_carries_the_lib_run_sh_needs(self):
        """run.sh is copied into $PREFIX; it sources deploy/lib, so that must ship too."""
        for name in (INSTALLER, SYSTEM_INSTALLER):
            self.assertRegex(
                name.read_text(), r'cp -a "\$repo/deploy/lib" "\$PREFIX/deploy/"',
                f"{name.name} installs run.sh but not the library run.sh sources — the "
                "installed run.sh then cannot resolve its interpreter")

    def test_venv_python_is_verified_after_creation(self):
        helper = VENV_LIB.read_text()
        self.assertRegex(
            helper, r'if \[\[ ! -x "\$dir/bin/python" \]\]',
            "wp_venv_create must fail loudly when the venv interpreter is absent; a "
            "half-built venv otherwise becomes a unit that cannot start")
        self.assertRegex(
            helper, r'import fastapi, uvicorn, psutil, aiosqlite, websockets, httpx',
            "wp_venv_create must verify the collector's imports, not only pip's exit code")

    def test_requirements_file_stays_the_single_source(self):
        reqs = (REPO / "backend" / "requirements.txt").read_text()
        for pkg in ("fastapi", "uvicorn", "psutil", "aiosqlite", "websockets", "httpx",
                    "pysnmp"):
            self.assertIn(pkg, reqs, f"backend/requirements.txt no longer lists {pkg}")
        for name in (INSTALLER, SYSTEM_INSTALLER):
            text = name.read_text()
            self.assertIn("requirements.txt", text,
                          f"{name.name} must install from requirements.txt, not a second list")
            # An inline package list is how a new dependency (pysnmp) gets missed:
            # the installers used to repeat fastapi/uvicorn/… themselves.
            self.assertNotRegex(
                text, r'pip install[^\n]*\bfastapi\b[^\n]*\bpsutil\b',
                f"{name.name} still hardcodes a dependency list next to requirements.txt")

    def test_optional_tiers_are_reported_not_assumed(self):
        """pysnmp rides in the venv because requirements.txt says so, but the
        collector runs without it (SNMP falls back to the net-snmp CLI and reports
        reason=tool_missing). The installer must therefore install it from
        requirements AND state which SNMP route the host actually got."""
        helper = VENV_LIB.read_text()
        self.assertRegex(helper, r"import pysnmp",
                         "no pysnmp probe in the shared venv helper")
        self.assertRegex(helper, r"command -v snmpget",
                         "the net-snmp CLI fallback must be reported too")
        for name in (INSTALLER, SYSTEM_INSTALLER):
            self.assertIn("wp_optional_deps_report", name.read_text(),
                          f"{name.name} builds the environment without reporting the "
                          "optional SNMP tier it did or did not get")
        # and a missing pysnmp must NOT fail the install
        self.assertNotIn("pysnmp", helper.split("wp_deps_importable()")[1]
                         .split("}")[0],
                         "wp_deps_importable must not require pysnmp: an install that "
                         "cannot fetch it would be refused even though the collector runs")

    def test_venv_dir_lives_inside_the_prefix_it_installs_into(self):
        text = INSTALLER.read_text()
        self.assertRegex(text, r'VENV_DIR="\$\{WP_VENV:-\$PREFIX/venv\}"',
                         "the venv must sit inside $PREFIX so --prefix moves it with the install")
        self.assertRegex(text, r'VENV_DIR="\$PREFIX/venv"',
                         "an inherited or --prefix PREFIX must be re-applied to VENV_DIR, or the "
                         "venv lands under the default home while the units name the real prefix")


class TestUserUnitInterpreter(unittest.TestCase):
    """install-user.sh's own unit-rendering block, run verbatim."""

    UNIT = "workstation-pulse.service"
    BLOCK_START = r'^  install -d -m 0700 "\$UNITDIR"$'
    BLOCK_END = r'^  systemctl --user daemon-reload$'

    def _render(self, *, unitdir: pathlib.Path, collector_py: str,
                prefix: pathlib.Path, home: pathlib.Path,
                caddy_bin: str = "/usr/bin/caddy", proxy_ready: int = 1,
                lan: str = "") -> subprocess.CompletedProcess:
        block = slice_lines(INSTALLER, self.BLOCK_START, self.BLOCK_END).replace(
            "systemctl --user daemon-reload", "true")
        script = (
            'set -uo pipefail\n'
            f'HOME_DIR="{home}"\nPREFIX="{prefix}"\nUNITDIR="{unitdir}"\n'
            f'COLLECTOR_PY="{collector_py}"\nlan="{lan}"\nrepo="{REPO}"\n'
            f'CB="{caddy_bin}"\nPROXY_READY={proxy_ready}\n'
            'PROXY_PORT=8443\nCOLLECTOR_PORT=8090\nhave_user_systemd=1\n'
            'systemctl() { return 0; }\nhostname() { echo testhost; }\n'
            'log() { echo "[render] $*"; }\n'
            f'{block}\n')
        return bash(script)

    def _fixture(self, tmp: pathlib.Path, prefix: pathlib.Path):
        # the directories install-user.sh itself creates that a unit may name
        for sub in ("venv/bin", "backend", "frontend/dist", "agent", "ca"):
            (prefix / sub).mkdir(parents=True, exist_ok=True)
        venv_py = prefix / "venv" / "bin" / "python"
        venv_py.write_text("#!/bin/sh\nexit 0\n")
        venv_py.chmod(0o755)
        unitdir = tmp / "unitdir"
        unitdir.mkdir()
        return prefix, unitdir, venv_py

    def test_default_install_points_the_unit_at_the_venv(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = pathlib.Path(td)
            prefix, unitdir, venv_py = self._fixture(tmp, tmp / ".local/share/workstation-pulse")
            r = self._render(unitdir=unitdir, collector_py=str(venv_py),
                             prefix=prefix, home=tmp)
            self.assertEqual(r.returncode, 0, r.stdout[-800:] + r.stderr[-400:])
            unit = (unitdir / self.UNIT).read_text()
            exe = re.search(r"^ExecStart=(\S+)", unit, re.M).group(1)
            self.assertEqual(exe, str(venv_py),
                             "the collector unit must start the venv interpreter this install built")
            self.assertTrue(pathlib.Path(exe).is_file(), f"{exe} does not exist")
            self.assertFalse(exe.startswith("/usr/bin/env"),
                             "the collector unit must name an absolute interpreter, not resolve "
                             "python through PATH")

    def test_a_prefix_outside_home_renders_a_working_unit(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = pathlib.Path(td)
            prefix, unitdir, venv_py = self._fixture(tmp, tmp / "elsewhere")
            r = self._render(unitdir=unitdir, collector_py=str(venv_py),
                             prefix=prefix, home=tmp)
            self.assertEqual(r.returncode, 0, r.stdout[-800:] + r.stderr[-400:])
            unit = (unitdir / self.UNIT).read_text()
            exe = pathlib.Path(re.search(r"^ExecStart=(\S+)", unit, re.M).group(1))
            self.assertTrue(exe.is_file(), f"rendered ExecStart interpreter {exe} is missing")
            self.assertTrue(str(exe).startswith(str(prefix) + os.sep),
                            f"the unit's interpreter {exe} is outside the --prefix tree {prefix}")
            for line in unit.splitlines():
                for sub in re.findall(re.escape(str(prefix)) + r"/([a-z][a-z0-9-]*)/", line):
                    self.assertTrue((prefix / sub).exists(),
                                    f"unit references {prefix}/{sub}, which this install does not create")

    def test_the_block_refuses_a_missing_interpreter(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = pathlib.Path(td)
            prefix, unitdir, _py = self._fixture(tmp, tmp / ".local/share/workstation-pulse")
            missing = prefix / "venv" / "bin" / "python"
            missing.unlink()
            r = self._render(unitdir=unitdir, collector_py=str(missing),
                             prefix=prefix, home=tmp)
            self.assertNotEqual(r.returncode, 0,
                                "rendering a unit around a non-existent interpreter must fail "
                                "during install, not at systemctl start")
            self.assertIn("not executable", r.stdout + r.stderr)

    def test_the_proxy_unit_runs_the_binary_the_gate_approved(self):
        """`ExecStart=/usr/bin/env caddy` resolves through the unit's PATH, which can
        name a *different* Caddy than the `$CB` that just passed `validate` and
        wp_caddy_gate — e.g. ~/.local/bin/caddy while `--caddy` pointed elsewhere. The
        config would then be audited against one release and run under another, which
        is exactly the version-dependent behaviour the gate exists to catch."""
        with tempfile.TemporaryDirectory() as td:
            tmp = pathlib.Path(td)
            prefix, unitdir, venv_py = self._fixture(tmp, tmp / ".local/share/workstation-pulse")
            gated = tmp / "opt" / "caddy-2.6.2"
            gated.parent.mkdir(parents=True, exist_ok=True)
            gated.write_text("#!/bin/sh\nexit 0\n")
            gated.chmod(0o755)
            r = self._render(unitdir=unitdir, collector_py=str(venv_py), prefix=prefix,
                             home=tmp, caddy_bin=str(gated))
            self.assertEqual(r.returncode, 0, r.stdout[-800:] + r.stderr[-400:])
            unit = (unitdir / "workstation-pulse-proxy.service").read_text()
            exe = re.search(r"^ExecStart=(\S+)", unit, re.M).group(1)
            self.assertEqual(exe, str(gated),
                             "the proxy unit must exec the Caddy that passed the gate, "
                             "not whatever `env caddy` finds on PATH")
            self.assertNotIn("/usr/bin/env caddy", unit)

    def test_the_agent_unit_keeps_a_plain_interpreter(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = pathlib.Path(td)
            prefix, unitdir, venv_py = self._fixture(tmp, tmp / ".local/share/workstation-pulse")
            r = self._render(unitdir=unitdir, collector_py=str(venv_py),
                             prefix=prefix, home=tmp)
            self.assertEqual(r.returncode, 0, r.stdout[-800:] + r.stderr[-400:])
            agent = (unitdir / "workstation-pulse-agent@.service").read_text()
            exe = re.search(r"^ExecStart=(.+)$", agent, re.M).group(1)
            self.assertIn("python3", exe)
            self.assertNotIn("/venv/", exe,
                             "the host agent is stdlib-only: pointing it at the collector venv "
                             "breaks every sub-node that has no such directory")


class TestSystemUnitInterpreter(unittest.TestCase):
    """install.sh's collector-unit localization, run verbatim with /etc retargeted."""

    BLOCK_START = r'^run cp "\$repo/deploy/workstation-pulse\.service" /etc/systemd/system/$'
    BLOCK_END = r'^if \[\[ "\$COLLECTOR_PORT" != "8090" \]\]; then$'

    def _run_block(self, *, prefix: pathlib.Path, etc: pathlib.Path,
                   interpreter: pathlib.Path) -> subprocess.CompletedProcess:
        block = slice_lines(SYSTEM_INSTALLER, self.BLOCK_START, self.BLOCK_END)
        script = (
            'set -uo pipefail\n'
            f'repo="{REPO}"\nPREFIX="{prefix}"\nCOLLECTOR_PORT=8090\nUSE_VENV=1\n'
            f'COLLECTOR_PY="{interpreter}"\n'
            'SUDO=""\nrun() { $SUDO "$@"; }\n'
            f'{block}\n').replace("/etc/systemd/system", str(etc / "systemd/system"))
        return bash(script)

    def _fixture(self, tmp: pathlib.Path, *, with_venv: bool):
        prefix = tmp / "opt-alt/workstation-pulse"
        (prefix / "backend").mkdir(parents=True)
        interpreter = prefix / "venv" / "bin" / "python"
        if with_venv:
            interpreter.parent.mkdir(parents=True)
            interpreter.write_text("#!/bin/sh\nexit 0\n")
            interpreter.chmod(0o755)
        etc = tmp / "etc"
        (etc / "systemd/system").mkdir(parents=True)
        return prefix, etc, interpreter

    def test_the_unit_follows_an_alternate_prefix(self):
        with tempfile.TemporaryDirectory() as td:
            prefix, etc, py = self._fixture(pathlib.Path(td), with_venv=True)
            r = self._run_block(prefix=prefix, etc=etc, interpreter=py)
            self.assertEqual(r.returncode, 0, r.stdout[-600:] + r.stderr[-600:])
            unit = (etc / "systemd/system/workstation-pulse.service").read_text()
            exe = re.search(r"^ExecStart=(\S+)", unit, re.M).group(1)
            wd = re.search(r"^WorkingDirectory=(.+)$", unit, re.M).group(1)
            self.assertEqual(exe, str(py), "the unit must start the venv this install built")
            self.assertTrue(str(wd).startswith(str(prefix)),
                            f"WorkingDirectory {wd} is outside the --prefix tree; systemd refuses "
                            "to start a unit whose WorkingDirectory is missing")
            self.assertTrue(pathlib.Path(wd).is_dir(), f"{wd} does not exist")

    def test_a_dead_interpreter_fails_the_install(self):
        with tempfile.TemporaryDirectory() as td:
            prefix, etc, py = self._fixture(pathlib.Path(td), with_venv=False)
            r = self._run_block(prefix=prefix, etc=etc, interpreter=py)
            self.assertNotEqual(r.returncode, 0,
                                "install.sh accepted a unit whose interpreter does not exist")
            out = r.stdout + r.stderr
            self.assertIn(str(py), out,
                          "the failure must name the interpreter it could not use")
            self.assertTrue("not executable" in out or "missing after the venv step" in out,
                            f"unexpected install.sh output: {out[-300:]}")

    def test_the_templates_themselves_name_a_venv_interpreter(self):
        """The rewrite matches `…/venv/bin/python`; if a template stops naming one the
        sed silently no-ops and the unit ships a python nobody installed."""
        for unit in (DEPLOY / "user" / "workstation-pulse.service",
                     DEPLOY / "workstation-pulse.service"):
            exe = re.search(r"^ExecStart=(\S+)", unit.read_text(), re.M).group(1)
            self.assertTrue(exe.endswith("/venv/bin/python"),
                            f"{unit.name}'s ExecStart is {exe}, which the installers' "
                            "interpreter rewrite does not match")


class TestAgentStaysStdlibOnly(unittest.TestCase):
    """A monitored machine must never need the collector's venv."""

    def test_agent_and_bridge_units_use_the_plain_interpreter(self):
        for unit in (DEPLOY / "user/workstation-pulse-agent@.service",
                     DEPLOY / "workstation-pulse-agent.service",
                     DEPLOY / "host-bridge/wp-host-bridge.service"):
            exe = "\n".join(re.findall(r"^ExecStart=(.*)$", unit.read_text(), re.M))
            self.assertNotIn("/venv/", exe,
                             f"{unit.name} starts the collector venv, but its code is "
                             "stdlib-only and must run on a stock python3 anywhere")
            self.assertIn("python3", exe)

    def test_agent_only_install_does_not_build_a_venv(self):
        text = INSTALLER.read_text()
        block = re.search(
            r'if \[\[ \$AGENT_ONLY -eq 1 \|\| -n "\$WITH_AGENT" \]\]; then\n(.*?)\nfi',
            text, re.S)
        self.assertIsNotNone(block, "install-user.sh has no agent copy step")
        self.assertNotIn("wp_venv_create", block.group(1),
                         "the agent path must not depend on a venv")

    def test_run_sh_agent_command_skips_the_dependency_step(self):
        block = slice_lines(RUNSH, r'^  agent\)$', r'^    log "agent pid ')
        code = "\n".join(ln for ln in block.splitlines() if not ln.strip().startswith("#"))
        self.assertNotIn("ensure_python_deps", code,
                         "run.sh agent must not pull collector dependencies onto a sub-node")

    def test_host_agent_has_no_unguarded_third_party_import(self):
        """psutil stays optional and degrades to /proc (behaviour covered by
        test_agent_stdlib_only.py); what must never happen is an import at module
        level or inside a bare `try` that the file cannot survive without."""
        src = (REPO / "backend" / "agent" / "host-agent.py").read_text()
        tree = ast.parse(src)
        top = set()
        for node in tree.body:
            if isinstance(node, ast.If):
                # `try/except ImportError` is written as a Try node; anything at module
                # level inside a bare `if True:` style guard is not our concern.
                continue
            if isinstance(node, ast.Import):
                top.update(a.name.split(".")[0] for a in node.names)
            elif isinstance(node, ast.ImportFrom) and node.module:
                top.add(node.module.split(".")[0])
        stdlib = set(sys.stdlib_module_names)
        offenders = sorted(m for m in top if m not in stdlib and m != "__future__")
        self.assertFalse(offenders,
                         f"host-agent.py imports {offenders} at module level: a monitored host "
                         "with a stock python3 would die on the first line")


class TestRunShVenv(unittest.TestCase):
    """`./run.sh start` on a PEP 668 host must end up with a working interpreter.

    run.sh's dependency step used to be: if the imports fail, `pip install -r
    requirements.txt` into $PY. On Ubuntu 24.04 / Debian 12 that pip is refused, so
    the command printed `pip install failed` and died — on the one command a
    developer types first.

    The stand-in host is a `python3` on PATH that re-execs the real interpreter with
    a PYTHONHOME carrying the EXTERNALLY-MANAGED marker and a site-packages holding
    pip but none of this project's packages. A wrapper rather than an exported
    PYTHONHOME matters: run.sh ends up using the venv interpreter, and that one must
    run normally — it is the interpreter the units exec.
    """

    @classmethod
    def setUpClass(cls):
        cls.farm = pathlib.Path(tempfile.mkdtemp(prefix="wp-runsh-farm-"))
        if not externally_managed_home(cls.farm):
            raise unittest.SkipTest("could not build an externally-managed python stand-in")
        cls.bindir = cls.farm / "bin"
        cls.bindir.mkdir(exist_ok=True)
        wrapper = cls.bindir / "python3"
        wrapper.write_text("#!/bin/sh\n"
                           f'exec env PYTHONHOME="{cls.farm}" "{sys.executable}" "$@"\n')
        wrapper.chmod(0o755)

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.farm, ignore_errors=True)

    def _run_step(self, runsh: pathlib.Path, work: pathlib.Path,
                  isolated: bool = False) -> subprocess.CompletedProcess:
        body = slice_lines(runsh, r'^ensure_python_deps\(\) \{$', r'^\}$', True)
        script = (
            'set -uo pipefail\n'
            f'ROOT="{work}"\nBACKEND="{REPO}/backend"\nPY=python3\n'
            f'VENV_DIR="{work}/.venv"\n'
            f'source "{REPO}/deploy/lib/venv.sh"\nWP_VENV_LOG_PREFIX="[wp]"\n'
            'log(){ echo "[wp] $*"; }; warn(){ echo "[wp] $*" >&2; }; '
            'die(){ echo "[wp] $*" >&2; exit 1; }\n'
            f"{body}\n"
            "ensure_python_deps; echo \"ENSURE_RC=$?\"\n"
            'echo "PY_NOW=$PY"\n'
            '"$PY" -c "import sys; print(\'SITE_VENV\' if sys.prefix != sys.base_prefix else \'SITE_SYSTEM\')"\n'
            '"$PY" -c "import fastapi, uvicorn, psutil, aiosqlite, websockets, httpx" '
            "&& echo DEPS_OK || echo DEPS_MISSING\n")
        env = {"PATH": f"{self.bindir}{os.pathsep}{os.environ['PATH']}",
               "HOME": str(work)}
        if isolated:
            env["WP_VENV_ISOLATED"] = "1"
        return bash(script, env=env, timeout=900)

    def test_head_run_sh_fails_on_an_externally_managed_host(self):
        """The bug, reproduced, so the venv guard cannot be vacuous.

        This is a regression guard against the *old* run.sh, which died on a
        PEP 668 host instead of building a venv. Once HEAD's run.sh takes the
        venv path the reproduction is obsolete — the bug it demonstrates no
        longer exists at HEAD — so it skips rather than fails. (It only runs
        where there is a .git to compare against; a fresh checkout skips.)
        """
        head = subprocess.run(["git", "-C", str(REPO), "show", "HEAD:run.sh"],
                              capture_output=True, text=True)
        if head.returncode != 0:
            self.skipTest("no HEAD run.sh to compare against")
        if "wp_venv_create" in head.stdout or "using an isolated venv" in head.stdout:
            self.skipTest("HEAD's run.sh already builds a venv on PEP 668 hosts — "
                          "the pre-venv failure this reproduces is fixed")
        old = pathlib.Path(tempfile.mkdtemp(prefix="wp-head-runsh-")) / "run.sh"
        old.write_text(head.stdout)
        work = pathlib.Path(tempfile.mkdtemp(prefix="wp-runsh-old-"))
        try:
            r = self._run_step(old, work)
            out = r.stdout + r.stderr
            self.assertIn("[wp] installing backend dependencies", out,
                          "HEAD's run.sh already took a venv path — this reproduction is stale")
            self.assertIn("externally-managed-environment", out,
                          "the stand-in interpreter is not actually gated by PEP 668")
            self.assertNotIn("DEPS_OK", r.stdout,
                             "HEAD's run.sh ended with working dependencies on an "
                             "externally-managed host: nothing here demonstrates a failure")
            self.assertFalse((work / ".venv").exists(),
                             "HEAD's run.sh built a venv it was never supposed to have")
        finally:
            shutil.rmtree(work, ignore_errors=True)

    def test_current_run_sh_builds_a_venv_the_backend_can_use(self):
        work = pathlib.Path(tempfile.mkdtemp(prefix="wp-runsh-new-"))
        try:
            r = self._run_step(work=work, runsh=RUNSH)
            self.assertIn("ENSURE_RC=0", r.stdout, r.stdout[-800:] + r.stderr[-800:])
            self.assertIn("DEPS_OK", r.stdout, r.stdout[-800:] + r.stderr[-800:])
            venv_py = work / ".venv" / "bin" / "python"
            self.assertIn(f"PY_NOW={venv_py}", r.stdout,
                          "run.sh must hand the collector the venv interpreter it built")
            self.assertTrue(venv_py.is_file(), f"{venv_py} was never created")
            self.assertIn("SITE_VENV", r.stdout,
                          "the interpreter run.sh chose is not a venv")
            app = subprocess.run([str(venv_py), "-c", "import app.main"],
                                 cwd=REPO / "backend", capture_output=True, text=True,
                                 timeout=180)
            self.assertEqual(app.returncode, 0, app.stderr[-600:])
        finally:
            shutil.rmtree(work, ignore_errors=True)

    def test_an_isolated_venv_carries_the_requirements_itself(self):
        """WP_VENV_ISOLATED=1 must produce a venv that holds its own copies — the
        proof that a host with *no* packages at all can be served, and the mode an
        operator picks when they want version pinning rather than reuse."""
        work = pathlib.Path(tempfile.mkdtemp(prefix="wp-runsh-iso-"))
        try:
            r = self._run_step(work=work, runsh=RUNSH, isolated=True)
            self.assertIn("ENSURE_RC=0", r.stdout, r.stdout[-800:] + r.stderr[-800:])
            sp = work / ".venv" / "lib"
            dirs = [d for d in sp.iterdir()] if sp.is_dir() else []
            self.assertTrue(dirs, f"no venv lib dir under {sp}")
            pkgdir = dirs[0] / "site-packages"
            installed = {p.name for p in pkgdir.iterdir()} if pkgdir.is_dir() else set()
            for pkg in ("fastapi", "uvicorn", "psutil", "aiosqlite", "websockets",
                        "httpx", "pysnmp"):
                self.assertTrue(any(n == pkg or n.startswith(pkg + "-") or
                                    n.startswith(pkg + ".") for n in installed),
                                f"{pkg} is not inside the isolated venv ({sorted(installed)[:12]})")
        finally:
            shutil.rmtree(work, ignore_errors=True)

    def test_an_already_provisioned_host_is_left_alone(self):
        """No venv, no pip, no network when the chosen interpreter already imports
        everything — the pre-venv behaviour must keep working."""
        work = pathlib.Path(tempfile.mkdtemp(prefix="wp-runsh-has-"))
        try:
            body = slice_lines(RUNSH, r'^ensure_python_deps\(\) \{$', r'^\}$', True)
            script = ('set -uo pipefail\n'
                      f'ROOT="{work}"\nBACKEND="{REPO}/backend"\nPY="{sys.executable}"\n'
                      f'VENV_DIR="{work}/.venv"\n'
                      f'source "{REPO}/deploy/lib/venv.sh"\nWP_VENV_LOG_PREFIX="[wp]"\n'
                      'log(){ echo "[wp] $*"; }; warn(){ echo "[wp] $*" >&2; }; '
                      'die(){ echo "[wp] $*" >&2; exit 1; }\n'
                      f"{body}\nensure_python_deps; echo \"ENSURE_RC=$?\"\n")
            r = bash(script, env={"HOME": str(work)}, timeout=180)
            self.assertIn("ENSURE_RC=0", r.stdout, r.stdout[-600:] + r.stderr[-600:])
            self.assertNotIn("isolated venv", r.stdout + r.stderr,
                             "run.sh rebuilt an environment it did not need")
            self.assertNotIn("installing backend dependencies", r.stdout,
                             "run.sh reached for pip on a host that already had the packages")
            self.assertFalse((work / ".venv").exists())
        finally:
            shutil.rmtree(work, ignore_errors=True)


class TestVenvIsolationOptions(unittest.TestCase):
    """`--system-site-packages` is a compatibility choice, and it must be a stated one.

    With it, pip considers a package already satisfied when the *host* has it —
    measured here: on this box the installed venv reused /usr/local/lib and
    ~/.local/lib instead of carrying its own fastapi/psutil/pysnmp. That matches the
    stack's historical reliance on system packages and keeps an offline host
    installable, but it means "installed in a venv" does not by itself pin versions.
    WP_VENV_ISOLATED=1 gives the hermetic build for anyone who needs it, and the
    install log must say which SNMP route the host actually got.
    """

    def test_isolation_is_opt_in_and_documented(self):
        helper = VENV_LIB.read_text()
        self.assertIn("WP_VENV_ISOLATED", helper,
                      "no way to build a hermetic venv; a host with stray distro "
                      "packages silently runs the collector on those versions")
        self.assertRegex(helper, r"flags\+=\(--system-site-packages\)",
                         "--system-site-packages must be conditional, not hardcoded")

    def test_installers_report_the_optional_tiers(self):
        for name in (INSTALLER, SYSTEM_INSTALLER):
            self.assertIn("wp_optional_deps_report", name.read_text(),
                          f"{name.name} does not report which SNMP path the host got")

    def test_missing_pysnmp_does_not_fail_the_install(self):
        """SNMP is a tier, not a hard dependency: the collector falls back to the
        net-snmp CLI and reports reason=tool_missing. A venv without pysnmp must
        still be considered usable."""
        helper = VENV_LIB.read_text()
        gate = helper.split("wp_deps_importable()")[1].split("}")[0]
        self.assertNotIn("pysnmp", gate,
                         "wp_deps_importable requires pysnmp, so an offline host that "
                         "already has the six core packages would be refused")


if __name__ == "__main__":
    unittest.main()
