"""Deploy-file consistency guards.

These exist because a real failure mode shipped once: the proxy config fronted
127.0.0.1:8090 while the collector unit bound a different port, so the dashboard
and the agent endpoints silently talked to *another* collector (different SQLite
DB), and perfectly valid node tokens were rejected with "invalid node token".
Nothing in the app would notice; only this check does.
"""
from __future__ import annotations

import pathlib
import re
import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

DEPLOY = Path(__file__).resolve().parents[2] / "deploy"


def read(name: str) -> str:
    return (DEPLOY / name).read_text(encoding="utf-8")


class TestCollectorPortAgreement(unittest.TestCase):
    """The *shipped* (default-port) configs must all name the same loopback port.

    install.sh / install-user.sh rewrite these when --collector-port is passed;
    the templates have to agree with each other first.
    """

    def test_system_unit_ports_are_consistent(self):
        unit = read("workstation-pulse.service")
        cli = set(re.findall(r"--port\s+(\d+)", unit))
        env = set(re.findall(r"^Environment=WP_PORT=(\d+)", unit, re.M))
        self.assertTrue(cli, "uvicorn --port missing from the collector unit")
        self.assertTrue(env, "WP_PORT missing from the collector unit")
        self.assertEqual(cli, env, "unit binds one port but tells the app another")

    def test_caddyfile_upstream_matches_unit_port(self):
        unit_port = set(re.findall(r"--port\s+(\d+)", read("workstation-pulse.service")))
        caddy = set(re.findall(r"reverse_proxy\s+127\.0\.0\.1:(\d+)", read("reverse-proxy/Caddyfile")))
        self.assertTrue(caddy, "no loopback upstream found in the Caddyfile")
        self.assertEqual(
            unit_port,
            caddy,
            f"collector binds {sorted(unit_port)} but the proxy fronts {sorted(caddy)}: "
            "agent pushes would be authenticated against a different database",
        )

    def test_nginx_upstream_matches_unit_port(self):
        unit_port = set(re.findall(r"--port\s+(\d+)", read("workstation-pulse.service")))
        nginx = set(re.findall(r"proxy_pass\s+http://127\.0\.0\.1:(\d+)", read("reverse-proxy/nginx.conf")))
        self.assertTrue(nginx, "no loopback proxy_pass found in nginx.conf")
        self.assertEqual(unit_port, nginx)

    def test_collector_stays_loopback(self):
        """A non-loopback bind in the shipped configs defeats the whole design."""
        unit = read("workstation-pulse.service")
        for host in re.findall(r"--host\s+(\S+)", unit) + re.findall(r"^Environment=WP_HOST=(\S+)", unit, re.M):
            self.assertTrue(
                host.startswith("127.") or host == "localhost",
                f"collector unit binds {host}; only the TLS proxy may listen publicly",
            )
        self.assertIn("WP_HOST=127.0.0.1", unit)

    def test_installers_rewrite_the_upstream_port(self):
        """Both installers accept --collector-port, so both must rewrite the proxy
        upstream to match. Dropping that line silently points the proxy at some
        other collector (a dev run, or the root install) with a different DB."""
        for name in ("install.sh", "install-user.sh"):
            script = read(name)
            self.assertIn("--collector-port", script, f"{name} advertises --collector-port")
            self.assertTrue(
                re.search(r"reverse_proxy 127\.0\.0\.1:8090#reverse_proxy 127\.0\.0\.1:\$COLLECTOR_PORT", script),
                f"{name} accepts --collector-port but never rewrites the Caddy upstream",
            )
            if "--nginx" in script:
                self.assertTrue(
                    re.search(r"proxy_pass http://127\.0\.0\.1:8090#proxy_pass http://127\.0\.0\.1:\$COLLECTOR_PORT", script),
                    f"{name} offers --nginx but never rewrites its upstream",
                )
            if "etc/systemd/system/workstation-pulse.service" in script:
                self.assertTrue(
                    re.search(r"--port 8090#--port \$COLLECTOR_PORT", script),
                    f"{name} accepts --collector-port but leaves the unit binding 8090",
                )

    def test_user_units_use_home_paths(self):
        """Rootless units must not reference /etc, /var or /opt."""
        for name in ("workstation-pulse.service", "workstation-pulse-proxy.service", "workstation-pulse-agent@.service"):
            unit = read(f"user/{name}")
            offenders = [
                token
                for token in ("/etc/", "/var/", "/opt/")
                if re.search(rf"^(Environment|WorkingDirectory|ExecStart|EnvironmentFile).*=.*{token}", unit, re.M)
            ]
            self.assertFalse(offenders, f"{name} still touches {offenders}")
            self.assertIn("WantedBy=default.target", unit, f"{name} must be wanted by the user session target")

    def test_agent_unit_runs_on_nixos(self):
        """The agent unit must start on NixOS as well as on a stock distro.

        NixOS has no /usr/bin/env and no /usr/bin/python3: an ExecStart naming
        either fails at step EXEC, and `Restart=always` turns that into a flap
        loop. A bare command is resolved through the unit's PATH instead, which
        finds the distro python on Debian/Ubuntu/Arch and the Nix one on NixOS.
        The unit also must not assume a writable path outside $HOME, or a
        ProtectHome-style directive, because a user unit on NixOS gets neither.
        """
        unit = read("user/workstation-pulse-agent@.service")
        exec_start = re.search(r"^ExecStart=(.+)$", unit, re.M).group(1)
        self.assertFalse(exec_start.startswith("/"),
                         f"ExecStart must be a PATH lookup, not an absolute path: {exec_start}")
        self.assertTrue(exec_start.split()[0].endswith("python3"),
                        f"the agent interpreter must be resolved by name: {exec_start}")
        self.assertNotIn("/usr/bin/env", exec_start)
        path = re.search(r"^Environment=PATH=(.+)$", unit, re.M)
        self.assertIsNotNone(path, "the unit needs an explicit PATH for the python3 lookup")
        self.assertIn("/run/current-system/sw/bin", path.group(1),
                      "NixOS puts its user-visible binaries under /run/current-system/sw/bin")
        self.assertIn("%h/.local/bin", path.group(1),
                      "a python3 the operator installed under $HOME must still resolve")
        for directive in ("ProtectHome", "ProtectSystem", "ReadWritePaths", "StateDirectory",
                          "RuntimeDirectory", "CacheDirectory"):
            active = [line for line in unit.splitlines()
                      if line.startswith(directive) and not line.startswith("#")]
            self.assertFalse(active,
                             f"the agent unit assumes a path outside $HOME ({directive}), "
                             f"which NixOS user units do not get")
        self.assertIn("Restart=always", unit, "the agent must come back after a crash")
        self.assertIn("--no-serve", exec_start,
                      "push-only: the agent must not open a listening port")


class TestInstallCarriesNoRuntimeState(unittest.TestCase):
    """Installing must not ship the checkout's local database or TLS key.

    The collector's SQLite file (node tokens, BMC passwords) lives in
    `backend/data/` and is gitignored, so a working checkout that has ever been
    run locally carries one. `cp -a backend` put it into the install tree, where
    it overwrote whatever was already installed and — because config.py defaults
    `WP_DB_PATH` to `<backend>/data/…` — became a second live database depending
    on which directory the collector started from. Same class of failure
    test_deploy_consistency exists for: two collectors, two DBs, tokens that
    look invalid. Measured before the fix: `cp -a` replaced an installed DB with
    the source one.
    """

    def _copy_step(self, script_name: str) -> str:
        """The installer's own collector-copy statements, executed verbatim."""
        script = read(script_name)
        m = re.search(r'^\s*for item in run\.sh.*?tar xf - -C "\$PREFIX/backend"\n',
                      script, re.M | re.S)
        self.assertIsNotNone(m, f"{script_name} no longer copies backend/ with excludes")
        return m.group(0)

    def _run_copy(self, script_name: str) -> pathlib.Path:
        repo = Path(__file__).resolve().parents[2]
        tmp = pathlib.Path(tempfile.mkdtemp())
        prefix = tmp / "prefix"
        prefix.mkdir()
        # A pre-existing install with its own secrets, which must survive.
        (prefix / "backend" / "data").mkdir(parents=True)
        (prefix / "backend" / "data" / "workstation-pulse.db").write_text("LIVE-DB")
        # install.sh wraps commands in `run() { $SUDO "$@"; }`; reproduce that
        # shape with no sudo, so the statements under test are its own.
        proc = subprocess.run(
            ["bash", "-c",
             f'repo="{repo}"; PREFIX="{prefix}"; SUDO=""; run() {{ $SUDO "$@"; }};\n'
             f'{self._copy_step(script_name)}'],
            capture_output=True, text=True, timeout=180)
        self.assertEqual(proc.returncode, 0, proc.stderr[:500])
        return prefix

    def test_user_installer_does_not_copy_the_local_db_or_certs(self):
        prefix = self._run_copy("install-user.sh")
        db = prefix / "backend" / "data" / "workstation-pulse.db"
        self.assertTrue(db.is_file(), "the pre-existing installed DB vanished")
        self.assertEqual(db.read_text(), "LIVE-DB",
                         "install-user.sh overwrote the installed database")
        self.assertFalse((prefix / "backend" / "certs").exists(),
                         "install-user.sh copied the checkout's TLS key material")
        self.assertFalse(list((prefix / "backend").rglob("__pycache__")),
                         "install-user.sh copied build cache")
        self.assertTrue((prefix / "backend" / "app" / "main.py").is_file(),
                        "the backend code itself must still be installed")

    def test_system_installer_does_not_copy_the_local_db_or_certs(self):
        prefix = self._run_copy("install.sh")
        db = prefix / "backend" / "data" / "workstation-pulse.db"
        self.assertEqual(db.read_text(), "LIVE-DB",
                         "install.sh overwrote the installed database")
        self.assertFalse((prefix / "backend" / "certs").exists())
        self.assertTrue((prefix / "backend" / "app" / "main.py").is_file())

    def test_the_checkout_actually_holds_the_state_being_excluded(self):
        """The guard is only meaningful while a dev DB/cert can be copied."""
        repo = Path(__file__).resolve().parents[2]
        self.assertTrue((repo / "backend" / "data").is_dir(),
                        "backend/data no longer exists — this guard needs revisiting")


class TestUserUnitsMatchTheInstalledLayout(unittest.TestCase):
    """Every path a user unit names must be a path install-user.sh creates.

    The collector unit used to say `$PREFIX/collector/backend` for
    WorkingDirectory and `$PREFIX/collector/frontend/dist` for WP_FRONTEND_DIST,
    a layout no installer ever produced (the tree lands at `$PREFIX/backend`).
    systemd refuses to start a unit whose WorkingDirectory is missing, so
    `systemctl --user start workstation-pulse` failed before uvicorn could bind
    and `Restart=always` flapped it — while the nohup fallback, which cd's into
    `$PREFIX/backend` itself, worked. Only a systemd host ever hit this, which is
    exactly the kind of gap these guards exist for.
    """

    UNITS = ("workstation-pulse.service", "workstation-pulse-proxy.service",
             "workstation-pulse-agent@.service")

    def _install_dirs(self) -> set:
        """First path component under $PREFIX that install-user.sh creates."""
        script = read("install-user.sh")
        created = set()
        # `for item in ...; do cp -a "$repo/$item" "$PREFIX/"` and the explicit
        # backend copy: everything the installer puts directly under $PREFIX.
        for m in re.finditer(r'for item in ([^;]+); do\s*\n\s*\[\[ -e "\$repo/\$item" \]\] '
                             r'&& (run )?cp -a', script):
            created.update(w for w in m.group(1).split())
        if re.search(r'tar xf - -C "\$PREFIX/backend"', script):
            created.add("backend")
        for m in re.finditer(r'install -d -m 0[0-9]+ "\$PREFIX/([a-z-]+)"', script):
            created.add(m.group(1))
        for m in re.finditer(r'cp -a "\$repo/([a-z/]+)" "\$PREFIX/([a-z-]+)/', script):
            created.add(m.group(2))
        # A directory created through a variable still counts, but only when the
        # script defines that variable as a $PREFIX subpath — which is how the
        # collector venv is made: `VENV_DIR="${WP_VENV:-$PREFIX/venv}"` followed by
        # `install -d -m 0755 "$VENV_DIR"`. Requiring the definition keeps this
        # from rubber-stamping an arbitrary path.
        prefix_dirs = {}
        for m in re.finditer(r'^(\w+)=[^\n]*\$\{?PREFIX\}?/([a-z][a-z0-9-]*)', script, re.M):
            prefix_dirs.setdefault(m.group(1), set()).add(m.group(2))
        for var, subs in prefix_dirs.items():
            pat = 'install -d -m 0[0-9]+ "\\$\\{?' + var + '\\}?"'
            if re.search(pat, script):
                created.update(subs)
        return created

    # $PREFIX/caddy is created by Caddy itself at run time (XDG_DATA_HOME points
    # at $PREFIX), not by the installer, so it is not a drift.
    RUNTIME_DIRS = {"caddy"}

    def test_unit_paths_live_under_installed_directories(self):
        created = self._install_dirs() | self.RUNTIME_DIRS
        self.assertIn("backend", created,
                      "install-user.sh no longer copies the backend tree to $PREFIX/backend")
        missing = []
        for name in self.UNITS:
            unit = read(f"user/{name}")
            for line in unit.splitlines():
                # active directives only: comments and Documentation= name files
                if not re.match(r"^(WorkingDirectory|Environment|EnvironmentFile|ExecStart)", line):
                    continue
                # a component followed by "/" is a directory reference; a bare
                # "workstation-pulse.db" or "README.md" is a file, not a dir
                for sub in re.findall(r"%h/\.local/share/workstation-pulse/([A-Za-z0-9_-]+)/",
                                      line):
                    if sub not in created:
                        missing.append(f"{name}: $PREFIX/{sub}")
        self.assertFalse(missing,
                         "user unit(s) reference directories install-user.sh never creates: "
                         + ", ".join(sorted(set(missing))))

    def test_collector_unit_working_directory_is_the_backend_dir(self):
        unit = read("user/workstation-pulse.service")
        wd = re.search(r"^WorkingDirectory=(.+)$", unit, re.M).group(1)
        self.assertTrue(wd.endswith("/backend"),
                        f"uvicorn imports app.* relative to the backend tree; "
                        f"WorkingDirectory={wd} cannot resolve 'app'")

    def test_frontend_dist_matches_the_copied_build(self):
        unit = read("user/workstation-pulse.service")
        dist = re.search(r"^Environment=WP_FRONTEND_DIST=(.+)$", unit, re.M).group(1)
        self.assertTrue(dist.endswith("frontend/dist"),
                        f"WP_FRONTEND_DIST={dist} is not a built SPA directory")
        # and that location must be inside a directory the installer fills
        self.assertNotIn("collector", dist,
                         f"{dist} names a layout no installer creates")


REPO = Path(__file__).resolve().parents[2]


class TestNixPackaging(unittest.TestCase):
    """The Nix package/module/flake must exist and stay consistent with the agent.

    Same class of guard as the rest of this file: a Nix file that silently
    drifts from the agent's real flags or env vars installs a node that pushes
    403s or fails at EXEC, and nothing in the app would notice.
    """

    def test_nix_files_exist(self):
        for rel in ("flake.nix", "nix/package.nix", "nix/module.nix"):
            self.assertTrue((REPO / rel).is_file(), f"{rel} is missing")

    def test_package_wraps_the_agent_with_make_wrapper(self):
        pkg = (REPO / "nix" / "package.nix").read_text(encoding="utf-8")
        self.assertIn("makeWrapper", pkg, "the package must use makeWrapper")
        self.assertIn("workstation-pulse-agent", pkg,
                      "the wrapper must install $out/bin/workstation-pulse-agent")
        self.assertIn("host-agent.py", pkg,
                      "the package must package backend/agent/host-agent.py")
        # NixOS has no /usr/bin/env and no /usr/bin/python3; the wrapper's
        # explicit interpreter is the fix (see test_agent_unit_runs_on_nixos).
        self.assertIn("python3", pkg)
        # lib.fileset.toSource keeps exactly the agent file in the derivation
        # and preserves paths relative to `root`, so the install step reads
        # $src/backend/agent/host-agent.py (needs a recent nixpkgs: lib.fileset
        # was experimental before Nix 2.24).
        self.assertIn("lib.fileset.toSource", pkg,
                      "the source must be filtered with lib.fileset.toSource")
        self.assertIn("root = ../.", pkg)
        self.assertIn("fileset = ../backend/agent/host-agent.py", pkg)
        self.assertIn("$src/backend/agent/host-agent.py", pkg,
                      "the install step must match the fileset's root-relative path")
        self.assertNotIn("src = lib.cleanSourceWith", pkg,
                         "the old cleanSourceWith filter is replaced by lib.fileset")
        # psutil rides on python3.withPackages: mkDerivation does NOT wire a
        # bare `pythonPath` attribute into makeWrapper, so that shape would
        # silently ship an agent without psutil.
        self.assertIn("python3.withPackages", pkg,
                      "the interpreter must carry psutil via python3.withPackages")
        self.assertIn("ps.psutil", pkg)
        self.assertNotIn("pythonPath =", pkg,
                         "pythonPath is not wired into makeWrapper; withPackages replaces it")
        # the wrapper command itself must stay syntactically intact: the
        # wrapProgram line, the --prefix PATH argument and the --suffix PATH
        # argument each end with a backslash continuation (a missing one
        # breaks the generated script)
        wrap = pkg[pkg.index("wrapProgram $out"):]
        self.assertIn("wrapProgram $out/bin/workstation-pulse-agent \\", wrap,
                      "the wrapProgram invocation must end with a backslash continuation")
        self.assertIn("--prefix PATH : ${lib.makeBinPath ([", wrap,
                      "the PATH prefix must open the tool list")
        self.assertIn("] ++ lib.optional (nvidiaPackage != null) nvidiaPackage)} \\", wrap,
                      "the tool list must close and continue to the next argument")
        self.assertIn("--suffix PATH : /run/current-system/sw/bin:/run/wrappers/bin", wrap,
                      "the ambient NixOS PATH suffix must be the final argument")

    def test_sed_substitutions_are_closed_before_the_quote(self):
        """Every `s<delim>…` expression in package.nix must be syntactically closed.

        installPhase is a Nix string that becomes a bash script, so a malformed
        sed expression is a *build* failure, not a runtime one: the derivation's
        installPhase dies with `sed: -e expression #1, char N: unterminated 's'
        command` and `nix build` never produces the agent. That shipped once —
        the shebang rewrite read `s|^…$|#!${…}` with no closing delimiter, and
        the user's host failed at installPhase. Nothing in the app notices a
        package that will not build, so this check does.
        """
        pkg = (REPO / "nix" / "package.nix").read_text(encoding="utf-8")
        # A `s` command is `s<delim>pattern<delim>replacement<delim>[flags]`; the
        # delimiter is any character other than alnum, space, tab or newline.
        # Anchor on the sed invocation, then find the `s` command letter and take
        # the character right after it: that character IS the delimiter. The
        # lookbehind allows a digit before the `s` (a line address like `1s|…`)
        # but not a letter/underscore, so ordinary words never match.
        expr = re.compile(r"\bsed\b.*?(?<![A-Za-z_])s([^\sA-Za-z0-9\\])")
        found = 0
        for lineno, line in enumerate(pkg.splitlines(), start=1):
            for m in expr.finditer(line):
                found += 1
                delim = m.group(1)
                # Count delimiters outside backslash escapes: `s|a\|b|c|` has a
                # literal pipe in the pattern and is still balanced.
                body = line[m.end():]
                parts = re.split(r"\\.", body)
                count = sum(part.count(delim) for part in parts)
                self.assertEqual(
                    count, 2,
                    f"line {lineno}: sed 's' expression uses delimiter {delim!r} "
                    f"{count} times after the command letter; it must appear exactly "
                    f"twice (pattern|replacement) so the command closes before the "
                    f"end of the line")
        self.assertGreater(found, 0,
                           "no sed substitution found — the shebang rewrite moved?")
        # The specific line that broke the build, pinned so a future edit that
        # reopens the same hole fails here rather than on a user's host.
        self.assertIn(
            "sed -i '1s|^#!/usr/bin/env python3$|"
            "#!${(python3.withPackages (ps: [ ps.psutil ])).interpreter}|' \\",
            pkg,
            "the agent shebang rewrite must be a closed s|…|…| substitution")

    def test_package_path_carries_the_telemetry_tools(self):
        pkg = (REPO / "nix" / "package.nix").read_text(encoding="utf-8")
        for tool in ("lm_sensors", "zfs", "ipmitool", "incus", "systemd",
                     "coreutils", "gnugrep", "gawk", "iproute2", "procps",
                     "util-linux"):
            self.assertIn(tool, pkg, f"the wrapper PATH must carry {tool}")
        self.assertIn("/run/current-system/sw/bin", pkg,
                      "nvidia-smi resolves via /run/current-system/sw/bin")
        self.assertIn("/run/wrappers/bin", pkg,
                      "nvidia-smi resolves via /run/wrappers/bin")
        self.assertIn("nvidiaPackage", pkg,
                      "the package must accept an optional nvidiaPackage input")
        self.assertIn("lib.optional (nvidiaPackage != null) nvidiaPackage", pkg,
                      "nvidiaPackage must join the wrapper PATH when provided")

    def test_module_option_names_match_the_spec(self):
        mod = (REPO / "nix" / "module.nix").read_text(encoding="utf-8")
        for opt in ("enable", "package", "nodeId", "serverUrl", "interval",
                    "pinnedServices", "environmentFile", "extraArgs"):
            self.assertRegex(mod, rf"\b{opt}\s*=",
                             f"services.workstation-pulse-agent is missing option {opt}")
        self.assertIn("services.workstation-pulse-agent", mod)
        self.assertIn("systemd.services.workstation-pulse-agent", mod)

    def test_module_auto_wires_the_nvidia_package(self):
        """On a NixOS GPU host nvidia-smi must resolve from the store.

        The module defaults `package` to null and, at use time, builds the
        flake's package passing config.hardware.nvidia.package as nvidiaPackage
        — so nvidia-smi comes from /nix/store instead of relying only on the
        ambient /run/current-system/sw/bin append. `hardware.nvidia.package`
        exists only when the NVIDIA module is imported, hence the `or null`.
        An explicit cfg.package is used verbatim: the operator owns its wiring.
        """
        mod = (REPO / "nix" / "module.nix").read_text(encoding="utf-8")
        self.assertRegex(mod, r"package\s*=\s*lib\.mkOption\s*\{[^}]*"
                              r"type\s*=\s*lib\.types\.nullOr\s+lib\.types\.package",
                         "the package option must be nullOr package so 'unset' is detectable")
        self.assertIn("default = null", mod,
                      "the package option must default to null (not a baked-in derivation)")
        self.assertIn("config.hardware.nvidia.package or null", mod,
                      "the module must auto-wire hardware.nvidia.package (with the "
                      "`or null` guard for hosts without the NVIDIA module)")
        self.assertIn("nvidiaPackage = config.hardware.nvidia.package or null", mod)
        self.assertRegex(mod, r"if cfg\.package != null then cfg\.package",
                         "an explicit package must be used verbatim, without the auto-wire")
        self.assertRegex(mod, r"pkgs\.callPackage \.\./nix/package\.nix",
                         "the default package must be the flake's package.nix derivation")

    def test_module_hardening_and_push_only_defaults(self):
        mod = (REPO / "nix" / "module.nix").read_text(encoding="utf-8")
        for directive in ('ProtectSystem = "full"', 'ProtectHome = "read-only"',
                          "PrivateTmp = true", 'Group = "render"'):
            self.assertIn(directive, mod, f"hardening directive {directive} missing")
        # push-only default: the agent must open no listening socket
        self.assertIn('"--no-serve"', mod,
                      "extraArgs must default to --no-serve (push only)")
        # the token is read from the environment file, never from argv
        self.assertIn("EnvironmentFile", mod)
        self.assertNotIn("--token", mod,
                         "the node token must never be passed on the command line")

    def test_flake_exports_the_required_outputs(self):
        flake = (REPO / "flake.nix").read_text(encoding="utf-8")
        self.assertIn("workstation-pulse-agent", flake,
                      "packages.x86_64-linux.workstation-pulse-agent missing")
        self.assertIn("nixosModules", flake, "nixosModules missing from the flake")
        self.assertIn("module.nix", flake,
                      "the flake must wire nix/module.nix into nixosModules")


if __name__ == "__main__":
    unittest.main()
