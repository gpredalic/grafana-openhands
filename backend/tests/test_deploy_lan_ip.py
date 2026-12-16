"""The chosen LAN address must match the address in the certificate.

`deploy/lib/lan-ip.sh` feeds one value into two places: the Caddy site token
`{$WP_LAN_IP}` (which decides the certificate's IP SAN) and the origin string the
operator pastes into Agent Canvas. If they diverge the browser fails the
handshake with a SAN mismatch, and the dashboard can only show "network error".

The helper is sourced by the installers and calls `ip`/`hostname`, so these
tests put a canned `ip` on PATH and run the real function under bash.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import os
import pathlib
import re
import stat
import subprocess
import tempfile
import unittest

REPO = pathlib.Path(__file__).resolve().parents[2]
HELPER = REPO / "deploy" / "lib" / "lan-ip.sh"


def _fake_ip(tmpdir: str, lines: list[str], hostname_lines=None) -> None:
    """Install stubs so detection has no real host info to fall back on."""
    body = ["#!/usr/bin/env bash", "cat <<'STUB'"]
    body += lines
    body += ["STUB"]
    path = pathlib.Path(tmpdir) / "ip"
    path.write_text("\n".join(body) + "\n")
    path.chmod(path.stat().st_mode | stat.S_IEXEC | stat.S_IXGRP)
    hb = ["#!/usr/bin/env bash", "echo '%s'" % (" ".join(hostname_lines) if hostname_lines else "")]
    hpath = pathlib.Path(tmpdir) / "hostname"
    hpath.write_text("\n".join(hb) + "\n")
    hpath.chmod(hpath.stat().st_mode | stat.S_IEXEC | stat.S_IXGRP)


def _run(fn: str, env: dict[str, str] | None = None,
         ip_lines: list[str] | None = None) -> subprocess.CompletedProcess:
    with tempfile.TemporaryDirectory() as tmp:
        path = os.environ["PATH"]
        if ip_lines is not None:
            _fake_ip(tmp, ip_lines, ["192.168.9.9"])
            path = f"{tmp}:{os.environ['PATH']}"
        full = dict(os.environ, PATH=path)
        full.pop("WP_LAN_IP", None)
        full.update(env or {})
        return subprocess.run(
            ["bash", "-c", f'set -u; . "{HELPER}"; {fn}'],
            capture_output=True, text=True, env=full, timeout=20)


def lan_ip(**kw) -> tuple[int, str]:
    r = _run("wp_lan_ip", **kw)
    return r.returncode, r.stdout.strip()


class PrefersTheRealLanAddress(unittest.TestCase):
    def test_docker_bridge_loses_to_a_lan_address(self):
        # The bug this prevents: `hostname -I | awk '{print $1}'` on an Incus
        # host routinely returns 172.20.0.1 first, minting a certificate nobody
        # on the LAN can validate.
        code, out = lan_ip(ip_lines=[
            "1: lo    inet 127.0.0.1/8 scope host lo",
            "3: docker0    inet 172.20.0.1/16 scope global docker0",
            "4: eth0    inet 192.168.50.41/24 scope global eth0",
        ])
        self.assertEqual(code, 0)
        self.assertEqual(out, "192.168.50.41")

    def test_ten_and_nineteen_eighty_beat_an_incus_bridge(self):
        _, out = lan_ip(ip_lines=[
            "5: br-incus    inet 172.20.0.1/24 scope global br-incus",
            "4: enp3s0    inet 192.168.1.50/24 scope global enp3s0",
        ])
        self.assertEqual(out, "192.168.1.50")

    def test_ten_is_preferred_over_nineteen_eighty(self):
        _, out = lan_ip(ip_lines=[
            "4: wlan0    inet 192.168.4.20/24 scope global wlan0",
            "9: tun0    inet 10.8.0.5/24 scope global tun0",
        ])
        self.assertEqual(out, "10.8.0.5")


class DegradesInsteadOfFailing(unittest.TestCase):
    def test_docker_bridge_alone_is_still_returned(self):
        # A container fronted by a bridge has no other answer; returning the
        # only address beats refusing to configure TLS at all.
        _, out = lan_ip(ip_lines=[
            "3: eth0    inet 172.20.0.2/16 scope global eth0",
        ])
        self.assertEqual(out, "172.20.0.2")

    def test_non_rfc1918_is_returned_rather_than_nothing(self):
        _, out = lan_ip(ip_lines=[
            "4: eth0    inet 203.0.113.9/24 scope global eth0",
        ])
        self.assertEqual(out, "203.0.113.9")

    def test_uses_hostname_when_ip_is_absent(self):
        # Stub `ip` prints no addresses, so the helper must fall back to the
        # second source rather than declaring detection impossible.
        r = _run("wp_lan_ip", ip_lines=[])
        self.assertEqual(r.returncode, 0, r.stderr.strip())
        self.assertEqual(r.stdout.strip(), "192.168.9.9")

    def test_no_addresses_is_a_failure_not_an_empty_string(self):
        # An empty WP_LAN_IP reaches the Caddyfile and breaks parsing of
        # `default_sni {$WP_LAN_IP:127.0.0.1}` outright; callers must be able to
        # tell "could not detect" from "detected nothing".
        code, out = lan_ip(ip_lines=[])   # stub hostname prints one address too
        self.assertEqual(out, "192.168.9.9", "the fallback source is used")
        # Truly no addresses anywhere -> non-zero, so installers can tell
        # "could not detect" from "detected nothing" (an empty WP_LAN_IP breaks
        # Caddyfile parsing of `default_sni {$WP_LAN_IP:...}`).
        with tempfile.TemporaryDirectory() as tmp:
            _fake_ip(tmp, [], [])
            env = dict(os.environ, PATH=f"{tmp}:{os.environ['PATH']}")
            env.pop("WP_LAN_IP", None)   # the override must not leak from the shell
            r = subprocess.run(
                ["bash", "-c", f'set -u; . "{HELPER}"; wp_lan_ip'],
                capture_output=True, text=True, timeout=20, env=env)
            self.assertNotEqual(r.returncode, 0)
            self.assertEqual(r.stdout.strip(), "")


class OperatorOverrideWins(unittest.TestCase):
    def test_wp_lan_ip_beats_local_detection(self):
        code, out = lan_ip(
            env={"WP_LAN_IP": "192.168.50.99"},
            ip_lines=["4: eth0    inet 192.168.50.41/24 scope global eth0"])
        self.assertEqual(code, 0)
        self.assertEqual(out, "192.168.50.99")


class HelperHygiene(unittest.TestCase):
    def test_no_unbound_variable_reads(self):
        # `set -u` is active in every installer that sources this file.
        r = _run("wp_all_ips", ip_lines=["4: eth0    inet 10.0.0.7/24 scope global eth0"])
        self.assertEqual(r.returncode, 0, r.stderr.strip())
        self.assertEqual(r.stdout.strip(), "10.0.0.7")

    def test_helpers_are_side_effect_free(self):
        text = HELPER.read_text()
        for banned in ("systemctl", "caddy", "mkdir", "curl", "export WP_LAN_IP"):
            self.assertNotIn(banned, text,
                             f"detection must not {banned}; installers decide")


class InstallersAgreeOnTheOneHelper(unittest.TestCase):
    """Each installer used to roll its own address detection."""

    def test_installer_uses_the_helper(self):
        for name in ("deploy/install.sh", "deploy/install-user.sh",
                     "deploy/host-bridge/install-host-bridge.sh"):
            text = (REPO / name).read_text()
            self.assertIn("lib/lan-ip.sh", text,
                          f"{name} must resolve the LAN address the same way")

    def test_caddyfile_names_the_lan_site_and_default_sni(self):
        text = (REPO / "deploy" / "reverse-proxy" / "Caddyfile").read_text()
        self.assertIn("default_sni {$WP_LAN_IP:127.0.0.1}", text)
        sites = [ln for ln in text.splitlines() if ln.startswith("localhost:")]
        self.assertEqual(len(sites), 1, "one site block, so routing cannot drift")
        self.assertIn("{$WP_LAN_IP:127.0.0.1}", sites[0])


class RenderedUnitsHaveNoLeftoverTokens(unittest.TestCase):
    """The refresh *script* carries @TOKENS@ like the unit does.

    It used to be copied verbatim (`cp`), so the deployed copy ran with
    BRIDGE_DIR set to the literal string "@BRIDGE_DIR@" and every derived path
    missed. These tests derive the token list from the script and the
    substitution list from the installer, so a new token cannot be added to one
    without the other.
    """

    SCRIPT = REPO / "deploy" / "host-bridge" / "wp-host-bridge-refresh.sh"
    INSTALLER = REPO / "deploy" / "host-bridge" / "install-host-bridge.sh"

    def _render_command(self) -> str:
        """The installer statement that produces the deployed refresh script."""
        lines = self.INSTALLER.read_text().splitlines()
        hits = [i for i, ln in enumerate(lines)
                if 'wp-host-bridge-refresh.sh" >' in ln]
        self.assertEqual(len(hits), 1,
                         "exactly one place may render the refresh script")
        # Walk back over the command's own continuation lines (trailing `\`).
        start = hits[0]
        while start > 0 and lines[start - 1].rstrip().endswith("\\"):
            start -= 1
        block = "\n".join(lines[start:hits[0] + 1])
        self.assertIn("sed", block, "the script must be rendered, not copied")
        self.assertNotIn("cp ", block,
                         "a copy alongside the render would reintroduce the bug")
        return block

    def test_every_token_the_script_uses_is_substituted_for_it(self):
        tokens = set(re.findall(r"@([A-Z_]+)@", self.SCRIPT.read_text()))
        substituted = set(re.findall(r"#@([A-Z_]+)@#", self._render_command()))
        self.assertEqual(tokens - substituted, set(),
                         f"installer never substitutes: {tokens - substituted}")

    def test_rendered_script_has_no_leftover_tokens(self):
        subs = dict(re.findall(r'-e "s#@([A-Z_]+)@#\$?\{?([A-Za-z_]+)\}?[^"]*"',
                               self._render_command()))
        rendered = self.SCRIPT.read_text()
        for token, var in subs.items():
            rendered = rendered.replace("@%s@" % token, "$(%s)" % var)
        leftover = set(re.findall(r"@[A-Z_]+@", rendered))
        self.assertEqual(leftover, set(), f"unrendered: {leftover}")
        bash = subprocess.run(["bash", "-n"], input=rendered, text=True,
                              capture_output=True, timeout=20)
        self.assertEqual(bash.returncode, 0, bash.stderr)


class RenderedByExecution(unittest.TestCase):
    """Execute the installer's own render command and inspect what it produced.

    The text-level tests cannot tell whether the substitutions are in the right
    order or whether a token survives because its pattern was mistyped. This runs
    the extracted command with every variable it references bound, writing into a
    temp tree, then checks the real output.
    """

    def _render(self) -> str:
        block = RenderedUnitsHaveNoLeftoverTokens()._render_command()
        with tempfile.TemporaryDirectory() as td:
            bridge_dir = os.path.join(td, "bridge")
            os.makedirs(bridge_dir)
            env = dict(
                os.environ,
                HERE=str(REPO / "deploy" / "host-bridge"),
                BRIDGE_DIR=bridge_dir,
                CONTAINER="workstation-pulse",
                PROXY_PORT="8443",
                CONF=os.path.join(td, "bridge.env"),
                LAN_ADDR="192.168.50.41",
                LISTEN_PORT="8761",
                CA_FILE=os.path.join(td, "root.crt"),
            )
            proc = subprocess.run(["bash", "-c", block], env=env, text=True,
                                  capture_output=True, timeout=30)
            self.assertEqual(proc.returncode, 0, proc.stderr)
            target = pathlib.Path(bridge_dir) / "wp-host-bridge-refresh.sh"
            self.assertTrue(target.exists(),
                            "the render wrote nothing to $BRIDGE_DIR")
            return target.read_text()

    def test_output_contains_no_token_syntax(self):
        self.assertEqual(set(re.findall(r"@([A-Z_]+)@", self._render())), set())

    def test_values_that_should_appear_do_appear(self):
        rendered = self._render()
        for needle in ("workstation-pulse", "8443", "192.168.50.41",
                       "8761", "root.crt"):
            self.assertIn(needle, rendered, needle)

    def test_deployed_script_is_valid_bash(self):
        bash = subprocess.run(["bash", "-n"], input=self._render(), text=True,
                              capture_output=True, timeout=20)
        self.assertEqual(bash.returncode, 0, bash.stderr)


if __name__ == "__main__":
    unittest.main()
