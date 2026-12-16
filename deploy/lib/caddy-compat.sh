#!/usr/bin/env bash
# Shared Caddy-version / log-scrubbing gate for the Workstation Pulse installers.
#
#   source deploy/lib/caddy-compat.sh
#   wp_caddy_gate "$CB" "$CADDYFILE" || exit 1
#
# Why this exists. The shipped Caddyfile scrubs credentials from *both* of Caddy's
# loggers (the site's named access log and the process/default logger). That
# scrubbing is only worth what the running binary actually honours:
#
#   * the flat `format filter { request>headers delete }` shorthand needs Caddy
#     >= 2.8 (upstream added the "assume unknown subdirective is a field" branch
#     to FilterEncoder.UnmarshalCaddyfile in 2.8; 2.6.2's parser only accepts
#     `wrap` and `fields`, so it aborts with
#     "unrecognized subdirective request>headers");
#   * on 2.6.2 the filter encoder also has *no default wrapped encoder*
#     (FilterEncoder.Provision returns `missing "wrap"`), so the oldest-supported
#     form must say `wrap json` explicitly;
#   * a proxy that starts with the filter block missing, mis-parsed, or silently
#     ignored is a credential leak into the journal, not a cosmetic regression.
#
# So the gate does not guess from version numbers alone: it adapts the *exact*
# config that is about to run and asserts in the JSON that every logger Caddy
# will use has the header map deleted. It fails loudly, and the callers refuse to
# start the proxy on failure.
#
# Measured (this sandbox, real binaries): Caddy 2.9.1 (/tmp/caddy) and Caddy
# 2.6.2-12+deb13u1 (the Debian/Ubuntu candidate from the distro repo). Both
# versions parse, validate, start, and produce 0 token values / 0 header maps in
# the process log with the `fields { … }` + `wrap json` form; 2.6.2 rejects the
# shorthand form and leaks 2 token values when the global block is absent.
#
# The only *accepted* difference on 2.6.2 is the log file's `mode 0640`: that
# release's FileWriter has no `mode` subdirective at all, so it is dropped
# silently rather than erroring. The gate reports it; the units' UMask=0077 and
# stack-user.sh's `umask 077` keep the file owner-only regardless.

# Oldest Caddy this project has actually exercised. Older is allowed only if the
# scrubbing assertion below passes; newer is assumed compatible until proven otherwise.
WP_CADDY_TESTED_FLOOR="2.6.2"

wp_caddy_version() { # $1 = caddy binary -> prints "2.6.2" etc, or nothing
  local cb="$1" out
  out="$("$cb" version 2>/dev/null | head -1)"
  printf '%s' "$out" | sed -n 's/^v\{0,1\}\([0-9][0-9]*\.[0-9][0-9]*\.[0-9][0-9]*\).*/\1/p'
}

# Compare dotted triples: wp_ver_lt 2.6.2 2.8.0 -> 0 (true)
wp_ver_lt() { # $1 a, $2 b -> true when a < b
  local a="$1" b="$2"
  [[ "$a" == "$b" ]] && return 1
  local IFS=.
  # shellcheck disable=SC2206
  local aa=($a) bb=($b) i
  for i in 0 1 2; do
    local x=$((10#${aa[i]:-0})) y=$((10#${bb[i]:-0}))
    (( x < y )) && return 0
    (( x > y )) && return 1
  done
  return 1
}

wp_caddy_gate() { # $1 caddy binary, $2 config path -> 0 when safe to run
  local cb="$1" cf="$2" ver rc verdict tmpdir
  ver="$(wp_caddy_version "$cb")"
  if [[ -z "$ver" ]]; then
    echo "[caddy] could not read a version from '$cb' — refusing to start a proxy whose log scrubbing I cannot verify." >&2
    return 1
  fi
  if wp_ver_lt "$ver" "$WP_CADDY_TESTED_FLOOR"; then
    echo "[caddy] Caddy $ver is older than the oldest version this project exercises ($WP_CADDY_TESTED_FLOOR); the config must still pass the scrubbing assertion below." >&2
  fi

  # `adapt` (not `validate`) so we can read the JSON; the caller's env already
  # carries WP_LAN_IP / WP_ACCESS_LOG, i.e. this is the config as it will run.
  # stdout and stderr are kept apart because Caddy warns on stderr ("Caddyfile
  # input is not formatted") and that would corrupt the JSON.
  local tmpdir
  tmpdir="$(mktemp -d "${TMPDIR:-/tmp}/wp-caddy-gate.XXXXXX")" || {
    echo "[caddy] could not create a temp dir to inspect the config" >&2; return 1; }
  "$cb" adapt --config "$cf" --adapter caddyfile > "$tmpdir/adapted.json" 2> "$tmpdir/adapted.err"
  rc=$?
  if [[ $rc -ne 0 ]]; then
    echo "[caddy] Caddy $ver cannot load $cf:" >&2
    head -5 "$tmpdir/adapted.err" | sed 's/^/[caddy]   /' >&2
    echo "[caddy] Refusing to start the proxy: a proxy that does not parse its config" >&2
    echo "[caddy]   has no log scrubbing, and node tokens would reach the journal." >&2
    echo "[caddy] A distro package Caddy is often older than the one this file was" >&2
    echo "[caddy]   written against. Install a current Caddy (https://caddyserver.com/docs/install)" >&2
    echo "[caddy]   or pass --caddy /path/to/a/newer/caddy." >&2
    rm -rf "$tmpdir"
    return 1
  fi

  verdict="$(python3 - "$tmpdir/adapted.json" <<'PY'
import json, sys
with open(sys.argv[1]) as fh:
    cfg = json.load(fh)
logs = (cfg.get("logging") or {}).get("logs") or {}
bad = []
for name, lg in logs.items():
    enc = lg.get("encoder") or {}
    if enc.get("format") != "filter":
        bad.append("%s: encoder is %r, not a filter" % (name, enc.get("format")))
        continue
    fields = enc.get("fields") or {}
    if (fields.get("request>headers") or {}).get("filter") != "delete":
        bad.append("%s: request>headers is not deleted" % name)
if "default" not in logs:
    bad.append("default: no global log block, so an unmatched Host header puts the "
               "request headers (X-Node-Token included) in the process log")

# A rootless proxy must not try to bind port 80. Caddy's automatic HTTPS adds a
# redirect server there for every host name it manages, and an ordinary uid
# cannot bind it on Ubuntu (net.ipv4.ip_unprivileged_port_start = 1024) — the unit
# dies with "bind: permission denied" and Restart=always flaps it. The check is on
# the adapted JSON, because that is what the release will actually provision:
# `auto_https disable_redirects` (or `off`) appears as automatic_https on the
# server. Any *other* server listening on :80 is also refused.
# WP_ALLOW_PORT80_REDIRECTS=1 is the operator's opt-out for a root install whose
# proxy service does carry CAP_NET_BIND_SERVICE (install.sh does that for the
# distro caddy.service); it never applies to a rootless unit.
import os
allow80 = os.environ.get("WP_ALLOW_PORT80_REDIRECTS", "") == "1"
notes = []
http = (cfg.get("apps") or {}).get("http") or {}
for name, srv in sorted((http.get("servers") or {}).items()):
    ah = srv.get("automatic_https") or {}
    if not (ah.get("disable") or ah.get("disable_redirects")):
        if allow80:
            notes.append("redirects left enabled on %s (WP_ALLOW_PORT80_REDIRECTS=1): "
                         "Caddy binds :80, which needs root or CAP_NET_BIND_SERVICE" % name)
        else:
            bad.append("%s: automatic HTTP->HTTPS redirects are enabled, so Caddy will "
                       "try to listen on :80 and a rootless proxy cannot bind it "
                       "(add `auto_https disable_redirects` to the global options)" % name)
    for addr in srv.get("listen") or []:
        if str(addr).endswith(":80") and not allow80:
            bad.append("%s: listens on %s, which a rootless proxy cannot bind"
                       % (name, addr))
# The first stdout line is the verdict the caller greps for; notes come after.
print("SCRUB_OK" if not bad else "SCRUB_MISSING")
for line in bad:
    print("  " + line)
for line in notes:
    print("NOTE " + line)
# A file writer with no "mode" means this release dropped the subdirective
# (Caddy < 2.8 has none) rather than that the config forgot it.
print("MODE_%s" % ("SET" if any((lg.get("writer") or {}).get("mode")
                               for lg in logs.values()) else "IGNORED"))
PY
)" || { echo "[caddy] could not inspect the adapted config" >&2; rm -rf "$tmpdir"; return 1; }
  rm -rf "$tmpdir"
  if [[ "${verdict%%$'\n'*}" == SCRUB_OK ]]; then
    [[ "$verdict" == *MODE_IGNORED* ]] && \
      echo "[caddy] note: Caddy $ver has no log-file 'mode' subdirective (added in 2.8), so the access log keeps the process umask; UMask=0077 in the unit / umask 077 in stack-user.sh keeps it owner-only."
    printf '%s\n' "$verdict" | grep '^NOTE ' | sed 's/^NOTE /[caddy] note: /' || true
    return 0
  fi
  echo "[caddy] Caddy $ver parsed $cf but the resulting loggers do NOT scrub credentials:" >&2
  printf '%s\n' "$verdict" | grep -v '^MODE_' | sed 's/^/[caddy]   /' >&2
  echo "[caddy] Refusing to start it. This is the leak that the global log block in" >&2
  echo "[caddy]   deploy/reverse-proxy/Caddyfile guards: a request whose Host matches no" >&2
  echo "[caddy]   site is logged by Caddy's default logger with the full header map." >&2
  return 1
}
