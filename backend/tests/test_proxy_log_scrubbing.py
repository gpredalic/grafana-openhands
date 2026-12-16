"""The proxy must scrub credentials from *every* logger it owns.

`deploy/reverse-proxy/Caddyfile` used to filter only its named access logger.
Caddy writes the access record of any request whose Host matches no site to the
*default* logger instead — the process log (stderr, and under systemd the
journal) — with the full request header map, `X-Node-Token` included. Measured
on Caddy 2.9.1: dialling the proxy with a Host it does not serve left the raw
token in the process log, and the access-log check that guards this file passed
anyway.

These tests parse the adapted JSON so the guard cannot be satisfied by a comment
or by a filter that only exists inside the site block. `scripts/proxy-e2e.sh`
asserts the same thing against a live proxy, because the filter's *effect* is
Caddy behaviour, not this file's.
"""
# TEST FIXTURE NOTE: the LAN addresses / hostnames in this file are
# synthetic test data (RFC1918-style placeholders), NOT real deployment
# values. They exercise parsing/matching logic and must stay out of source.

from __future__ import annotations

import json
import os
import shutil
import subprocess
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
CADDYFILE = REPO / "deploy" / "reverse-proxy" / "Caddyfile"


def caddy_binary():
    """Where the installers look for Caddy, plus an explicit override."""
    for cand in (os.environ.get("WP_CADDY_BIN", ""), shutil.which("caddy") or "",
                 str(Path.home() / ".local/bin/caddy"), "/usr/local/bin/caddy",
                 "/usr/bin/caddy"):
        if cand and Path(cand).is_file():
            return cand
    return None


CADDY = caddy_binary()


def adapted() -> dict | None:
    """The JSON Caddy builds from the shipped Caddyfile, or None if no caddy here."""
    if CADDY is None:
        return None
    proc = subprocess.run(
        [CADDY, "adapt", "--config", str(CADDYFILE), "--adapter", "caddyfile"],
        capture_output=True, text=True, timeout=60,
        env={"WP_LAN_IP": "192.168.50.41", "WP_ACCESS_LOG": "/tmp/wp-test-access.log",
             "PATH": "/usr/bin:/bin"},
    )
    if proc.returncode != 0:
        raise AssertionError(f"caddy adapt failed: {proc.stderr.strip()[:300]}")
    return json.loads(proc.stdout)


class ScrubbingCoversEveryLogger(unittest.TestCase):
    def test_caddyfile_text_has_the_filter_twice(self):
        """One inside site{} (the named access log), one in the global block.

        A text-level check so the guard still runs where caddy is not installed.
        """
        text = CADDYFILE.read_text()
        blocks = [m.start() for m in __import__("re").finditer(
            r"format\s+filter\s*\{", text)]
        self.assertGreaterEqual(
            len(blocks), 2,
            "the credential scrubbing must apply to the default logger too, not "
            "only to the site's named access log",
        )

    @unittest.skipIf(adapted() is None, "no caddy binary on this host")
    def test_default_logger_excludes_and_scrubs(self):
        cfg = adapted()
        logs = cfg["logging"]["logs"]
        default = logs.get("default")
        self.assertIsNotNone(
            default,
            "no global log block: an unmatched Host header puts the request "
            "headers, X-Node-Token included, in the process log",
        )
        enc = default.get("encoder") or {}
        self.assertEqual(enc.get("format"), "filter",
                         "the default logger is not a filter encoder")
        fields = enc.get("fields") or {}
        self.assertEqual((fields.get("request>headers") or {}).get("filter"), "delete",
                         "the default logger still writes the request header map")
        uri = fields.get("request>uri") or {}
        self.assertEqual(uri.get("filter"), "query")
        self.assertIn({"type": "delete", "parameter": "token"}, uri.get("actions") or [],
                      "the default logger still writes ?token= in the clear")

    @unittest.skipIf(adapted() is None, "no caddy binary on this host")
    def test_named_access_logger_is_still_scrubbed(self):
        """The pre-existing guarantee must not regress while the new one is added."""
        cfg = adapted()
        named = {k: v for k, v in cfg["logging"]["logs"].items() if k != "default"}
        self.assertTrue(named, "the site block's named access logger disappeared")
        for name, logger in named.items():
            fields = ((logger.get("encoder") or {}).get("fields") or {})
            self.assertEqual((fields.get("request>headers") or {}).get("filter"),
                             "delete", f"{name} logs the header map")
        # The default must not double-write what the site logger already wrote.
        excludes = (cfg["logging"]["logs"]["default"].get("exclude") or [])
        self.assertTrue(excludes,
                        "the default logger re-logs matched-site requests")

    @unittest.skipIf(adapted() is None, "no caddy binary on this host")
    def test_the_default_logger_still_reaches_the_process_log(self):
        """It stays on stderr/journal: routing failures must remain visible."""
        logs = adapted()["logging"]["logs"]
        writer = logs["default"].get("writer") or {}
        self.assertNotEqual(writer.get("output"), "file",
                            "the default logger was redirected to a file; "
                            "`journalctl -u caddy` would go quiet")


if __name__ == "__main__":
    unittest.main()
