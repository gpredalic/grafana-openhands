#!/usr/bin/env python3
"""Verification test for deploy/reverse-proxy/Caddyfile port bindings.

Proves:
1. The proxy-port site header has the leading colon (port-only listen).
2. There is no bare-port site header (which Caddy would treat as a hostname).
3. skip_install_trust appears exactly once (in the global options block).
4. No site header listens on :443 or :80.
5. The placeholder default is 8443 and WP_PROXY_PORT is the env var
   (so 8543 is achievable via env).
"""
import re
import sys
from pathlib import Path

CADDYFILE = Path(__file__).resolve().parent / "Caddyfile"


def main() -> int:
    content = CADDYFILE.read_text(encoding="utf-8")
    failures = []

    # 1. Proxy-port site header has the leading colon.
    if ":{$WP_PROXY_PORT" not in content:
        failures.append("Missing ':{$WP_PROXY_PORT' site header (leading colon)")

    # 2. No bare-port site header (no ' {$WP_PROXY_PORT' without leading colon).
    #    Only check actual site header lines (ending with '{'), not comments.
    for line in content.split('\n'):
        stripped = line.strip()
        if stripped.startswith('#'):
            continue  # Skip comment lines
        if ' {$WP_PROXY_PORT' in line and not line.strip().startswith(':'):
            failures.append(f"Found bare-port site header (missing leading colon): {line}")

    # 3. skip_install_trust appears exactly once as a directive (not in comments).
    #    Count only non-comment lines that contain skip_install_trust.
    directive_count = 0
    for line in content.split('\n'):
        stripped = line.strip()
        if stripped.startswith('#'):
            continue  # Skip comment lines
        if 'skip_install_trust' in line:
            directive_count += 1
    if directive_count != 1:
        failures.append(f"skip_install_trust directive appears {directive_count} times, expected exactly 1")

    # 4. No site header listens on :443 or :80.
    #    Site headers are lines that contain '{' and look like host/port specs.
    #    Allowed ports: 8443, 8543, 8544, and any {$WP_PROXY_PORT:...} placeholder.
    site_header_re = re.compile(r"^([^\s#][^\n]*?)\s*\{", re.MULTILINE)
    for match in site_header_re.finditer(content):
        header = match.group(1)
        # Skip lines that are clearly not site headers (e.g. inside blocks).
        # Site headers typically contain a port or hostname.
        if ":" in header or header.startswith("{"):
            # Check for :443 or :80 as a listen port (not part of 8443/8543/8544).
            if re.search(r":443\b", header) and "8443" not in header:
                failures.append(f"Site header listens on :443: {header}")
            if re.search(r":80\b", header) and "8543" not in header and "8544" not in header:
                failures.append(f"Site header listens on :80: {header}")

    # 5. Placeholder default is 8443 and WP_PROXY_PORT is the env var.
    if ":{$WP_PROXY_PORT:8443}" not in content:
        failures.append("Missing ':{$WP_PROXY_PORT:8443}' placeholder (default 8443)")

    if failures:
        print("FAIL: Caddyfile port binding test failed:")
        for f in failures:
            print(f"  - {f}")
        return 1

    print("PASS: Caddyfile port binding test passed")
    print("  - Proxy-port site header has leading colon")
    print("  - No bare-port site header")
    print("  - skip_install_trust appears exactly once")
    print("  - No site header listens on :443 or :80")
    print("  - Placeholder default is 8443, WP_PROXY_PORT is the env var")
    return 0


if __name__ == "__main__":
    sys.exit(main())
