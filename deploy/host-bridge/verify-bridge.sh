#!/usr/bin/env bash
# verify-bridge.sh — end-to-end proof of the host bridge path:
#
#   browser -> [bridge on the host's LAN address] -> [TLS proxy] -> collector 127.0.0.1:8090
#
# The unit tests (backend/tests/test_host_bridge.py) cover the gates: the TLS
# ClientHello peek, the peer allowlist, per-connection re-resolution, prompt
# shutdown. What they cannot cover is the behaviour that only exists on a
# network — a real handshake through the relay, the collector's own auth still
# enforced at the far end, live wss:// frames, credential scrubbing in the proxy
# log, and recovery after restarts. This script does, against the *shipped*
# deploy/reverse-proxy/Caddyfile and the real collector.
#
# Usage:
#   ./deploy/host-bridge/verify-bridge.sh                       # start a stack, check it
#   ./deploy/host-bridge/verify-bridge.sh --lan-ip <lan-ip> # publish a specific address
#   ./deploy/host-bridge/verify-bridge.sh --origin https://<ip>:<port> --ca <root.crt>
#       # external mode: check a stack that is already running; starts nothing
#   ./deploy/host-bridge/verify-bridge.sh --keep                # leave it up for poking
#
# The topology it reproduces, and the one substitution: the TLS proxy normally
# lives inside the Incus container at the container's bridge address. Here the
# proxy is Caddy on this machine, dialled at a stand-in container address
# (--proxy-ip, default 127.0.0.2) — deliberately NOT one of Caddy's site names,
# so a no-SNI handshake still falls through to default_sni exactly as it does in
# the container. The Caddyfile, the collector, the bridge and the refresh script
# are the real files.
#
# Checks (each one a failure mode that has actually happened on this project):
#   1  GET /api/health over TLS through the published port          -> 200
#   2  that TLS verifies against the *proxy's* CA                   -> passthrough, no MITM
#      the certificate names the address that was dialled           -> the IP-SAN contract
#      a direct dial of the proxy answers too                       -> the relay is not the only path
#   3  agent ingest through the relay: valid token 200, none 403, wrong 403
#   4  no token value and no request header map in the proxy access log
#   5  wss:// upgrade to /ws/telemetry: hello + tick frames at the collector cadence
#   6  cleartext on the published port is refused; the published port does not
#      exist on loopback; the collector answers on loopback and nowhere else
#   7  stop the relay -> the origin goes dark; relaunch -> traffic resumes.
#      Restart the proxy (the container) -> the same relay resumes, unassisted.
#   8  the container moves address: the refresh script repoints bridge.env, and a
#      relay started from that config follows it
#   9  the bridge's own counters after all of the above
#
# Only `incus` and `systemctl --user restart` are stubbed (this machine has
# neither), and those lines say so rather than claiming more. Exits non-zero if
# any check that could run failed; checks that cannot run report SKIP.
set -uo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd "$HERE/../.." && pwd)"
# shellcheck source=../lib/caddy-compat.sh
. "$repo/deploy/lib/caddy-compat.sh"
PY="${WP_PYTHON:-python3}"

LAN_IP=""                                  # the address a LAN browser dials
ORIGIN=""                                  # external mode
CA=""
COLLECTOR_PORT="${WP_COLLECTOR_PORT:-8090}"
PROXY_PORT="${WP_PROXY_PORT:-8543}"        # the TLS proxy's HTTPS/WSS port
BRIDGE_PORT="${WP_BRIDGE_PORT:-8544}"      # what the bridge publishes on the LAN
PROXY_IP="${WP_PROXY_IP:-127.0.0.2}"       # stand-in for the container's address
RUNDIR="$(mktemp -d "${TMPDIR:-/tmp}/wp-verify.XXXXXX")"
PIDS=()
KEEP=0
BRIDGE_PID=""
PROXY_PID=""
BRIDGE_DIR="$RUNDIR/deployed"              # mirrors ~/.local/share/workstation-pulse/bridge
CONF_FILE="$RUNDIR/home/.config/workstation-pulse/bridge.env"

usage() { sed -n '2,48p' "$0" | sed 's/^# \{0,1\}//'; }

while [[ $# -gt 0 ]]; do
  case "$1" in
    --lan-ip)         LAN_IP="$2"; shift 2 ;;
    --origin)         ORIGIN="$2"; shift 2 ;;
    --ca)             CA="$2"; shift 2 ;;
    --proxy-ip)       PROXY_IP="$2"; shift 2 ;;
    --proxy-port)     PROXY_PORT="$2"; shift 2 ;;
    --bridge-port)    BRIDGE_PORT="$2"; shift 2 ;;
    --collector-port) COLLECTOR_PORT="$2"; shift 2 ;;
    --keep)           KEEP=1; shift ;;
    -h|--help)        usage; exit 0 ;;
    *) echo "unknown option: $1" >&2; usage >&2; exit 2 ;;
  esac
done

fail=0
ok()   { printf '  ok    %-46s %s\n' "$1" "${2:-}"; }
bad()  { printf '  FAIL  %-46s %s\n' "$1" "${2:-}"; fail=1; }
skip() { printf '  skip  %-46s %s\n' "$1" "${2:-}"; }
note() { printf '  note  %s\n' "$1"; }

stop_all() {
  # --keep means exactly that: leave the stack running for poking. Without it,
  # every process this script started is stopped, and its state removed.
  if [[ $KEEP -eq 1 ]]; then
    note "left running (pids: ${PIDS[*]:-none}); state in $RUNDIR"
    trap - EXIT
    return
  fi
  for pid in "${PIDS[@]:-}"; do kill "$pid" 2>/dev/null || true; done
  sleep 0.4
  for pid in "${PIDS[@]:-}"; do kill -9 "$pid" 2>/dev/null || true; done
  rm -rf "$RUNDIR"
}
trap stop_all EXIT

is_ipv4() { [[ "$1" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]]; }
can_bind() { "$PY" -c "import socket,sys; s=socket.socket(); s.bind((sys.argv[1],0)); s.close()" "$1" 2>/dev/null; }
port_closed() {  # port_closed <host> <port> -> 0 when nothing answers the TCP connect
  "$PY" -c "
import socket,sys
s=socket.socket(); s.settimeout(2)
rc=s.connect_ex((sys.argv[1],int(sys.argv[2]))); s.close(); sys.exit(0 if rc else 1)" "$1" "$2" 2>/dev/null
}

# ---------------------------------------------------------------------------
# Shape of the run.
# ---------------------------------------------------------------------------
external=0
if [[ -n "$ORIGIN" ]]; then
  external=1
  rest="${ORIGIN#*://}"; rest="${rest#*://}"
  DIAL_HOST="${rest%%:*}"; DIAL_PORT="${rest##*:}"
  LAN_IP="${LAN_IP:-$DIAL_HOST}"
  echo "verify-bridge (external mode): checking https://$DIAL_HOST:$DIAL_PORT — nothing started here"
  [[ -n "$CA" && -f "$CA" ]] || skip "certificate verification" "no readable --ca: curl runs with -k"
else
  # The same resolver the installers use: the certificate name and the origin
  # the browser dials have to be the same string (deploy/lib/lan-ip.sh).
  # shellcheck source=lib/lan-ip.sh
  . "$repo/deploy/lib/lan-ip.sh"
  [[ -n "$LAN_IP" ]] || LAN_IP="$(wp_lan_ip || true)"
  [[ -n "$LAN_IP" ]] || { echo "no LAN address found; pass --lan-ip <address>" >&2; exit 1; }
  is_ipv4 "$LAN_IP" || { echo "--lan-ip must be an IPv4 literal (the address the browser dials)" >&2; exit 1; }
  can_bind "$LAN_IP" || { echo "$LAN_IP is not local to this machine; --lan-ip must be an address it owns" >&2; exit 1; }
  [[ "$PROXY_IP" != "$LAN_IP" ]] || { echo "--proxy-ip must differ from --lan-ip: the proxy address stands in for the container" >&2; exit 1; }
  can_bind "$PROXY_IP" || { echo "cannot use $PROXY_IP as the proxy address; pass --proxy-ip" >&2; exit 1; }

  CB="${WP_CADDY_BIN:-}"
  [[ -n "$CB" ]] || CB="$(command -v caddy || true)"
  [[ -x "$CB" ]] || CB="$HOME/.local/bin/caddy"
  [[ -x "$CB" ]] || { echo "caddy not found (a static binary in ~/.local/bin/caddy is enough; or set WP_CADDY_BIN)" >&2; exit 1; }

  DIAL_HOST="$LAN_IP"; DIAL_PORT="$BRIDGE_PORT"
  # Preflight: this run must own every port it tests. If something is already
  # listening, a readiness check can be satisfied by *that* process, and the run
  # would then verify a stack whose CA and certificates it does not control.
  for spec in "$PROXY_IP:$PROXY_PORT" "$LAN_IP:$BRIDGE_PORT" "127.0.0.1:$COLLECTOR_PORT"; do
    if ! port_closed "${spec%%:*}" "${spec##*:}"; then
      echo "$spec is already in use. Free it, or choose other ports with" >&2
      echo "  --proxy-port/--bridge-port/--collector-port — or verify a stack that is" >&2
      echo "  already running with: --origin https://<lan>:<port> --ca <root.crt>" >&2
      exit 1
    fi
  done
  echo "verify-bridge: browser https://$DIAL_HOST:$DIAL_PORT  ->  relay  ->  proxy $PROXY_IP:$PROXY_PORT  ->  collector 127.0.0.1:$COLLECTOR_PORT"
  note "state in $RUNDIR (removed on exit unless --keep)"

  # ---- collector: loopback only, throwaway DB, this checkout's code ----------
  ( cd "$repo/backend" && exec env WP_PORT="$COLLECTOR_PORT" WP_HOST=127.0.0.1 \
      WP_DATA_DIR="$RUNDIR/data" WP_DB_PATH="$RUNDIR/data/wp.db" \
      "$PY" -m uvicorn app.main:app --host 127.0.0.1 --port "$COLLECTOR_PORT" \
      >"$RUNDIR/collector.log" 2>&1 ) &
  PIDS+=($!)
  for _ in $(seq 1 60); do
    curl -fsS --max-time 2 "http://127.0.0.1:$COLLECTOR_PORT/api/health" >/dev/null 2>&1 && break
    sleep 0.5
  done
  curl -fsS --max-time 2 "http://127.0.0.1:$COLLECTOR_PORT/api/health" >/dev/null 2>&1 || {
    echo "collector did not come up; tail of collector.log:" >&2
    tail -20 "$RUNDIR/collector.log" >&2; exit 1; }

  # ---- proxy: the SHIPPED Caddyfile, only ports and log path rewritten -------
  # Same rewrites the installers make: the published port, the log path, and the
  # upstream. Skipping the last one is the failure test_deploy_consistency exists
  # for — the proxy would front a *different* collector (different DB), so valid
  # node tokens come back 403 with nothing in the app to explain it.
  sed -e "s/:8443/:$PROXY_PORT/g" \
      -e "s#reverse_proxy 127\.0\.0\.1:8090#reverse_proxy 127.0.0.1:$COLLECTOR_PORT#g" \
      -e "s#{\$WP_ACCESS_LOG:/var/log/caddy/workstation-pulse.access.log}#{\$WP_ACCESS_LOG:$RUNDIR/access.log}#" \
      "$repo/deploy/reverse-proxy/Caddyfile" > "$RUNDIR/Caddyfile"
  WP_LAN_IP="$LAN_IP" "$CB" validate --config "$RUNDIR/Caddyfile" --adapter caddyfile >/dev/null 2>&1 || {
    echo "shipped Caddyfile failed validation with WP_LAN_IP=$LAN_IP" >&2
    echo "  caddy: $CB ($("$CB" version 2>/dev/null | head -1))" >&2
    exit 1; }
  # The same scrubbing gate the installers run: validating only proves the file
  # parses. On a Caddy that cannot honour the filter block the checks below would
  # pass against an unscrubbed proxy or, worse, the harness would report a config
  # as deployable when the user's distro Caddy rejects it.
  XDG_DATA_HOME="$RUNDIR/caddy" XDG_CONFIG_HOME="$RUNDIR/conf" XDG_STATE_HOME="$RUNDIR/state" \
    WP_ACCESS_LOG="$RUNDIR/access.log" WP_LAN_IP="$LAN_IP" \
    wp_caddy_gate "$CB" "$RUNDIR/Caddyfile" || { echo "caddy scrubbing gate failed" >&2; exit 1; }

  start_proxy() {
    env XDG_DATA_HOME="$RUNDIR/caddy" XDG_CONFIG_HOME="$RUNDIR/conf" \
        XDG_STATE_HOME="$RUNDIR/state" WP_ACCESS_LOG="$RUNDIR/access.log" \
        WP_LAN_IP="$LAN_IP" \
        "$CB" run --config "$RUNDIR/Caddyfile" --adapter caddyfile \
        >>"$RUNDIR/proxy.log" 2>&1 &
    PROXY_PID=$!; PIDS+=("$PROXY_PID")
    for _ in $(seq 1 120); do
      # The answer must come from *this* process: a proxy already running on the
      # same port would otherwise satisfy the check and leave the run testing a
      # stack whose CA and certificates it does not own.
      kill -0 "$PROXY_PID" 2>/dev/null || return 1
      [[ "$(curl -sk -o /dev/null -w '%{http_code}' --max-time 2 \
              "https://$PROXY_IP:$PROXY_PORT/api/health" 2>/dev/null)" == "200" ]] && return 0
      sleep 0.25
    done
    return 1
  }
  start_proxy || { echo "proxy never answered on $PROXY_IP:$PROXY_PORT (this run's process died or the port is taken); tail of proxy.log:" >&2
                   tail -20 "$RUNDIR/proxy.log" >&2; exit 1; }
  # Caddy keeps its CA under $XDG_DATA_HOME/caddy/pki/...
  for cand in "$RUNDIR/caddy/caddy/pki/authorities/local/root.crt" \
              "$RUNDIR/caddy/pki/authorities/local/root.crt"; do
    [[ -n "$CA" ]] && break
    [[ -f "$cand" ]] && CA="$cand"
  done
  [[ -n "$CA" && -f "$CA" ]] || { echo "the proxy produced no local CA under $RUNDIR/caddy" >&2; exit 1; }

  # ---- the bridge under test, deployed the way the installer deploys it ------
  mkdir -p "$BRIDGE_DIR" "$(dirname "$CONF_FILE")"
  cp "$HERE/wp-host-bridge.py" "$BRIDGE_DIR/"
  start_bridge() {   # start_bridge <upstream host:port>
    "$PY" "$BRIDGE_DIR/wp-host-bridge.py" \
        --listen "$LAN_IP:$BRIDGE_PORT" --upstream "$1" \
        --allow 10.0.0.0/8,172.16.0.0/12,192.168.0.0/16,127.0.0.0/8 \
        --status-file "$RUNDIR/bridge-status.json" \
        >>"$RUNDIR/bridge.log" 2>&1 &
    BRIDGE_PID=$!; PIDS+=("$BRIDGE_PID")
    for _ in $(seq 1 40); do
      kill -0 "$BRIDGE_PID" 2>/dev/null || return 1   # bind failed: report it, do not fake a pass
      port_closed "$LAN_IP" "$BRIDGE_PORT" || return 0
      sleep 0.25
    done
    return 1
  }
  start_bridge "$PROXY_IP:$PROXY_PORT" || { echo "bridge did not start; tail of bridge.log:" >&2
                    tail -20 "$RUNDIR/bridge.log" >&2; exit 1; }
fi

https_code() {  # https_code <path> -> status code, body in $RUNDIR/last.body
  local path="$1" cacert=()
  [[ -n "$CA" && -f "$CA" ]] && cacert=(--cacert "$CA") || cacert=(-k)
  curl -sS "${cacert[@]}" --max-time 15 -o "$RUNDIR/last.body" \
       -w '%{http_code}' "https://$DIAL_HOST:$DIAL_PORT$path" 2>/dev/null
}
cert_san() {  # cert_san <host> <port> -> the SAN line of whatever certificate is served
  echo | openssl s_client -connect "$1:$2" 2>/dev/null \
    | openssl x509 -noout -ext subjectAltName 2>/dev/null | tail -n +2 | tr '\n' ' ' | sed 's/  */ /g'
}

# ---------------------------------------------------------------------------
echo
echo "1. connectivity — HTTPS through the published port"
code="$(https_code /api/health)"
if [[ "$code" == "200" ]] && grep -q '"status": *"ok"' "$RUNDIR/last.body" 2>/dev/null; then
  ok "GET /api/health -> 200" "https://$DIAL_HOST:$DIAL_PORT"
else
  bad "GET /api/health" "code '$code' (403/404 would mean TLS worked and routing did not)"
fi

# ---------------------------------------------------------------------------
echo
echo "2. TLS — the relay passes bytes through; the proxy's own certificate arrives"
if [[ -n "$CA" && -f "$CA" && "$code" == "200" ]]; then
  ok "verified against the proxy CA" "the bridge holds no key, so it cannot MITM"
else
  bad "verified against the proxy CA" "CA=$CA code=$code"
fi
san="$(cert_san "$DIAL_HOST" "$DIAL_PORT")"
if [[ -n "$san" ]]; then
  ok "certificate served through the relay" "$san"
  if is_ipv4 "$DIAL_HOST"; then
    # Why WP_LAN_IP exists: a client dialling an IP literal sends no SNI
    # (RFC 6066), so the proxy can only select this certificate through
    # default_sni. Measured here rather than assumed.
    case "$san" in
      *"IP Address:$DIAL_HOST"*) ok "SAN names the dialled IP" "no-SNI ClientHello got the IP certificate" ;;
      *) bad "SAN names the dialled IP" "expected IP Address:$DIAL_HOST, got [$san]" ;;
    esac
  fi
else
  skip "certificate served through the relay" "openssl read no certificate"
fi
if [[ $external -eq 0 ]]; then
  # Unverified on purpose: the proxy answers, but the certificate it serves on an
  # address that is not one of its site names is the default_sni one (measured:
  # dialling the stand-in container address yields IP Address:<LAN_IP>, which
  # correctly fails verification for that address). The browser never dials here.
  direct_code="$(curl -sSk -o /dev/null -w '%{http_code}' --max-time 10 \
                   "https://$PROXY_IP:$PROXY_PORT/api/health" 2>/dev/null)"
  [[ "$direct_code" == "200" ]] \
    && ok "the proxy itself answers at $PROXY_IP:$PROXY_PORT" "cert [$(cert_san "$PROXY_IP" "$PROXY_PORT")] — the relay is not the only path" \
    || bad "the proxy itself answers at $PROXY_IP:$PROXY_PORT" "got '$direct_code'"
fi

# ---------------------------------------------------------------------------
echo
echo "3. authentication — the collector's node-token gate, reused rather than bypassed"
NODE="${WP_VERIFY_NODE:-my-workstation}"
TOKEN=""
if [[ $external -eq 0 ]]; then
  TOKEN="$(curl -sS --max-time 10 -X POST "http://127.0.0.1:$COLLECTOR_PORT/api/nodes/$NODE/token" \
            2>/dev/null | "$PY" -c 'import json,sys; print(json.load(sys.stdin).get("token",""))' 2>/dev/null)"
fi
push_code() {
  local cacert=() now; now="$(date +%s)"
  [[ -n "$CA" && -f "$CA" ]] && cacert=(--cacert "$CA") || cacert=(-k)
  curl -sS "${cacert[@]}" --max-time 15 -o /dev/null -w '%{http_code}' \
    -X POST "https://$DIAL_HOST:$DIAL_PORT/api/agent/push?node_id=$NODE" \
    -H 'content-type: application/json' "$@" \
    -d "{\"node_id\":\"$NODE\",\"ts\":$now,\"sections\":{}}" 2>/dev/null
}
if [[ -n "$TOKEN" ]]; then
  got="$(push_code -H "X-Node-Token: $TOKEN")"
  [[ "$got" == "200" ]] && ok "push, valid X-Node-Token -> 200" "the header survives the relay untouched" \
                       || bad "push, valid X-Node-Token" "$got (expected 200)"
  got="$(push_code)"
  [[ "$got" == "403" ]] && ok "push, no token -> 403" "the bridge adds no trust of its own" \
                       || bad "push, no token" "$got (expected 403)"
  got="$(push_code -H 'X-Node-Token: definitely-wrong')"
  [[ "$got" == "403" ]] && ok "push, wrong token -> 403" \
                       || bad "push, wrong token" "$got (expected 403)"
else
  skip "auth matrix" "no node token could be minted (external mode); scripts/proxy-e2e.sh covers it"
fi

# ---------------------------------------------------------------------------
echo
echo "4. credentials stay out of the proxy access log"
# The access logger only receives requests whose Host matches a site; everything
# this harness dials through the relay carries the *published* port in its Host, so
# it lands in the default logger (checked in 4b) and the access log can stay empty
# — which would make this check report "no access log" instead of measuring the
# scrubbing it exists for. Send one request that does match a site name first.
if [[ $external -eq 0 && -n "$TOKEN" ]]; then
  # --http1.1 is required: over HTTP/2 curl derives :authority from the URL, so the
  # explicit Host (which is what selects the site, and therefore the access logger)
  # would be ignored and this probe would land in the default logger like the rest.
  curl -sSk --http1.1 --max-time 10 -o /dev/null -X POST \
    "https://$PROXY_IP:$PROXY_PORT/api/agent/push?node_id=$NODE&token=$TOKEN" \
    -H "Host: $LAN_IP:$PROXY_PORT" -H 'content-type: application/json' \
    -H "X-Node-Token: $TOKEN" \
    -d "{\"node_id\":\"$NODE\",\"ts\":$(date +%s),\"sections\":{}}" 2>/dev/null
  # Caddy opens the file on its first record and syncs about once a second.
  for _ in 1 2 3 4 5 6 7 8 9 10; do [[ -s "$RUNDIR/access.log" ]] && break; sleep 0.5; done
fi
if [[ -f "$RUNDIR/access.log" && -n "$TOKEN" ]]; then
  hits="$(grep -cF -- "$TOKEN" "$RUNDIR/access.log" 2>/dev/null || true)"
  hdrs="$(grep -cF -- '"headers"' "$RUNDIR/access.log" 2>/dev/null || true)"
  lines="$(wc -l < "$RUNDIR/access.log")"
  mode="$(stat -c '%a' "$RUNDIR/access.log" 2>/dev/null || stat -f '%Lp' "$RUNDIR/access.log" 2>/dev/null)"
  [[ "${hits:-0}" == "0" && "${hdrs:-0}" == "0" ]] \
    && ok "access log clean" "$lines lines, 0 token values, 0 header maps, mode $mode" \
    || bad "access log clean" "$hits token value(s), $hdrs header maps in $lines lines"
else
  skip "access log" "no access log for this run"
fi

# ---------------------------------------------------------------------------
echo
echo "4b. the proxy's process log is scrubbed too, for a Host it does not serve"
# Caddy's *default* logger receives the access record of any request whose Host
# header matches no site, and it writes the full request header map. Before the
# global `log` block was added to the Caddyfile, this exact probe put the raw
# X-Node-Token in the process log (measured: 3 token values) while every
# access-log check still passed.
if [[ $external -eq 0 && -n "$TOKEN" && -f "$RUNDIR/proxy.log" ]]; then
  probe_host="wp-verify-unmatched.invalid"
  before_records="$(grep -c '"logger":"http.log.access"' "$RUNDIR/proxy.log" 2>/dev/null || true)"
  for h in "$LAN_IP:$PROXY_PORT" "$probe_host:$PROXY_PORT"; do
    curl -sSk --http1.1 -o /dev/null -w '' -X POST \
      "https://$PROXY_IP:$PROXY_PORT/api/agent/push?node_id=$NODE" \
      -H "Host: $h" -H 'content-type: application/json' -H "X-Node-Token: $TOKEN" \
      -d "{\"node_id\":\"$NODE\",\"ts\":$(date +%s),\"sections\":{}}" 2>/dev/null
  done
  curl -sSk --http1.1 -o /dev/null -X POST \
    "https://$PROXY_IP:$PROXY_PORT/api/agent/push?node_id=$NODE&token=$TOKEN" \
    -H "Host: $probe_host:$PROXY_PORT" -H 'content-type: application/json' \
    -d "{\"node_id\":\"$NODE\",\"ts\":$(date +%s),\"sections\":{}}" 2>/dev/null
  sleep 2
  leak="$(grep -cF -- "$TOKEN" "$RUNDIR/proxy.log" 2>/dev/null || true)"
  maps="$(grep -cF -- '"headers"' "$RUNDIR/proxy.log" 2>/dev/null || true)"
  seen="$(grep -c '"logger":"http.log.access"' "$RUNDIR/proxy.log" 2>/dev/null || true)"
  if [[ "${leak:-0}" == "0" ]]; then
    ok "no token in the process log" "$(( ${seen:-0} - ${before_records:-0} )) access records logged, $leak credential values, $maps header maps"
  else
    bad "no token in the process log" "$leak raw token value(s) in proxy.log — the global log block in deploy/reverse-proxy/Caddyfile is missing or ineffective"
  fi
else
  skip "process log scrubbing" "needs a started stack and a node token"
fi

# ---------------------------------------------------------------------------
echo
echo "5. WebSockets — wss:// upgrade and live frames through the relay"
if "$PY" -c 'import websockets' 2>/dev/null; then
  "$PY" - "$DIAL_HOST" "$DIAL_PORT" "$CA" <<'PY'
import asyncio, json, ssl, sys, time
import websockets

host, port, ca = sys.argv[1], sys.argv[2], sys.argv[3]
if ca:
    ctx = ssl.create_default_context(cafile=ca)
else:
    ctx = ssl._create_unverified_context()
    print("  note  unverified handshake: no CA given for this run")


async def main():
    hello, ticks = None, []
    async with websockets.connect(f"wss://{host}:{port}/ws/telemetry?window=300",
                                  ssl=ctx, max_size=None) as ws:
        deadline = time.monotonic() + 45
        while time.monotonic() < deadline:
            try:
                msg = json.loads(await asyncio.wait_for(ws.recv(), timeout=15))
            except (asyncio.TimeoutError, TimeoutError):
                break
            if msg.get("type") == "hello" and hello is None:
                hello = msg
            elif msg.get("type") == "tick":
                ticks.append(time.perf_counter())
            if hello and len(ticks) >= 6:
                break
    if not hello:
        raise SystemExit("no hello frame over wss through the relay")
    if len(ticks) < 6:
        raise SystemExit(f"only {len(ticks)} tick frames over wss")
    gaps = sorted(b - a for a, b in zip(ticks, ticks[1:]))
    target = hello["data"]["tick_seconds"]
    p50, mx = gaps[len(gaps) // 2], gaps[-1]
    print("  ok    %-46s nodes=%d backfill=%d ticks=%d target=%.2fs p50=%.3fs max=%.3fs"
          % ("wss hello + tick frames", len(hello["data"]["nodes"]),
             len(hello["data"].get("backfill") or {}), len(ticks), target, p50, mx))
    if abs(p50 - target) > 0.25 or mx > target * 2.5:
        raise SystemExit("cadence outside the collector's own tolerance")


asyncio.run(main())
PY
  [[ $? -eq 0 ]] || bad "wss through the relay" "see above"
else
  skip "wss frames" "python 'websockets' not importable here"
fi
# The stdlib-only version of the same check, which is what runs on a host that
# has nothing installed: it also asserts the upgrade, the first frame, that
# cleartext is refused and that the collector port is not published.
check_out="$("$PY" "$HERE/wp-bridge-check.py" --origin "https://$DIAL_HOST:$DIAL_PORT" \
              ${CA:+--ca "$CA"} --lan-ip "$LAN_IP" --collector-port "$COLLECTOR_PORT" \
              --no-cadence 2>&1)"
summary="$(printf '%s\n' "$check_out" | tail -1)"
printf '%s\n' "$check_out" | sed 's/^/        /'
if printf '%s\n' "$summary" | grep -qE "0 failed"; then
  ok "wp-bridge-check.py" "$summary"
else
  bad "wp-bridge-check.py" "$summary"
fi

# ---------------------------------------------------------------------------
echo
echo "6. the guards — cleartext refused, published port LAN-only, collector private"
if [[ $external -eq 0 ]]; then
  verdict="$("$PY" - "$DIAL_HOST" "$DIAL_PORT" <<'PY'
import socket, sys
host, port = sys.argv[1], int(sys.argv[2])
try:
    s = socket.create_connection((host, port), 5)
    s.sendall(b"GET /api/health HTTP/1.1\r\nHost: x\r\n\r\n")
    s.settimeout(5)
    data = s.recv(4096)
    s.close()
    leak = b'"status"' in data and b"uvicorn" in data.lower()
    print("LEAK" if leak else f"refused ({len(data)} bytes came back)")
except OSError as exc:
    print(f"refused ({type(exc).__name__})")
PY
)"
  case "$verdict" in
    refused*) ok "cleartext on the TLS port is refused" "$verdict" ;;
    *)        bad "cleartext on the TLS port is refused" "$verdict" ;;
  esac

  if port_closed 127.0.0.1 "$BRIDGE_PORT"; then
    ok "published port exists only on the LAN address" "nothing on 127.0.0.1:$BRIDGE_PORT"
  else
    bad "published port exists only on the LAN address" "127.0.0.1:$BRIDGE_PORT accepted a connection"
  fi

  if port_closed "$LAN_IP" "$COLLECTOR_PORT"; then
    ok "collector :$COLLECTOR_PORT unreachable off loopback" "$LAN_IP refused"
  else
    bad "collector :$COLLECTOR_PORT unreachable off loopback" "$LAN_IP accepted a connection — EXPOSED"
  fi
  loop="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 4 "http://127.0.0.1:$COLLECTOR_PORT/api/health" 2>/dev/null)"
  [[ "$loop" == "200" ]] && ok "collector still answers on loopback, as designed" "200" \
                         || bad "collector still answers on loopback" "$loop"
  note "the peer allowlist gate is unit-tested: a local test cannot forge a non-local source address"
else
  skip "guards" "external mode: this script does not own the listeners"
fi

# ---------------------------------------------------------------------------
echo
echo "6b. the loopback-upstream trap, reproduced on purpose"
# Why --upstream must never be 127.0.0.1: with no SNI the proxy chooses the
# certificate by the address the connection arrived on, so a relay dialling
# loopback always gets the loopback certificate and the browser's check against
# the LAN address in its URL fails. Measured here so the warning in
# wp-host-bridge.py is a demonstrated consequence, not a theory.
if [[ $external -eq 0 && "$PROXY_IP" != 127.0.0.1 ]]; then
  probe_port=$((BRIDGE_PORT + 11))
  # No --allow here: a client dialling the LAN address arrives with a LAN source,
  # which the default private allowlist accepts.
  "$PY" "$BRIDGE_DIR/wp-host-bridge.py" --listen "$LAN_IP:$probe_port" \
      --upstream "127.0.0.1:$PROXY_PORT" \
      >"$RUNDIR/badbridge.log" 2>&1 &
  PIDS+=($!)
  for _ in $(seq 1 20); do
    port_closed "$LAN_IP" "$probe_port" || break
    sleep 0.25
  done
  bad_san="$(cert_san "$LAN_IP" "$probe_port")"
  case "$bad_san" in
    *"IP Address:$LAN_IP"*)
      bad "a loopback upstream misnames the certificate" "expected the loopback SAN, got [$bad_san]" ;;
    "")
      skip "a loopback upstream misnames the certificate" "no certificate on :$probe_port" ;;
    *)
      ok "a loopback upstream serves the wrong certificate" "[$bad_san] for https://$LAN_IP:$probe_port" ;;
  esac
  grep -q "is loopback" "$RUNDIR/badbridge.log" \
    && ok "the bridge warns about it at start" "" \
    || bad "the bridge warns about it at start" "no warning in $RUNDIR/badbridge.log"
  kill "${PIDS[-1]}" 2>/dev/null || true
fi

# ---------------------------------------------------------------------------
echo
echo "7. restart recovery"
if [[ $external -eq 0 ]]; then
  kill "$BRIDGE_PID" 2>/dev/null || true
  sleep 0.5
  if port_closed "$DIAL_HOST" "$DIAL_PORT"; then
    ok "relay stopped -> the published origin goes dark" "no listener"
  else
    bad "relay stopped -> the published origin goes dark" "$DIAL_HOST:$DIAL_PORT still accepted connections"
  fi
  start_bridge "$PROXY_IP:$PROXY_PORT" || bad "relaunch the relay" "bridge did not come back"
  got="$(https_code /api/health)"
  [[ "$got" == "200" ]] && ok "traffic resumes after a relay restart" "200" \
                       || bad "traffic resumes after a relay restart" "got '$got'"

  # A container restart: the proxy dies and comes back while the relay is left
  # alone. Per-connection connect() is what recovers — a cached upstream would
  # hang every browser.
  kill "$PROXY_PID" 2>/dev/null || true
  sleep 0.6
  down="$(https_code /api/health)"
  [[ "$down" != "200" ]] && ok "proxy down -> the origin stops answering" "got '$down'" \
                         || bad "proxy down -> the origin stops answering" "still 200 (a stale path?)"
  start_proxy || bad "restart the proxy" "proxy did not come back"
  got="$(https_code /api/health)"
  [[ "$got" == "200" ]] && ok "the same relay recovers after a proxy restart" "200, the bridge was never restarted" \
                       || bad "the same relay recovers after a proxy restart" "got '$got'"
  # And a browser reconnect right after: the WS path again, through the relay
  # that never restarted.
  re="$("$PY" "$HERE/wp-bridge-check.py" --origin "https://$DIAL_HOST:$DIAL_PORT" \
         ${CA:+--ca "$CA"} --lan-ip "$LAN_IP" --collector-port "$COLLECTOR_PORT" \
         --no-cadence 2>&1 | tail -1)"
  printf '%s\n' "$re" | grep -qE "0 failed" && ok "a fresh client reconnects end to end" "$re" \
                                            || bad "a fresh client reconnects end to end" "$re"
else
  skip "restart recovery" "external mode: this script will not restart someone else's processes"
fi

# ---------------------------------------------------------------------------
echo
echo "8. the container moves address — the refresh timer follows it"
if [[ $external -eq 0 ]]; then
  moved="$("$PY" -c "
import ipaddress, sys
a = ipaddress.ip_address(sys.argv[1])
n = a + 1
print(str(n))
" "$PROXY_IP" 2>/dev/null || true)"
  if [[ -z "$moved" ]] || ! can_bind "$moved"; then
    skip "address move" "no second local address ($moved) to move the proxy to"
  else
    # Run the *deployed* copy of the refresh script, rendered exactly the way
    # install-host-bridge.sh renders it.
    sed -e "s#@BRIDGE_DIR@#$BRIDGE_DIR#" -e "s#@CONTAINER@#workstation-pulse#" \
        -e "s#@PROXY_PORT@#$PROXY_PORT#" -e "s#@CONF@#$CONF_FILE#" \
        -e "s#@LAN_IP@#$LAN_IP#" -e "s#@LISTEN_PORT@#$DIAL_PORT#" -e "s#@CA_FILE@#$CA#" \
        "$HERE/wp-host-bridge-refresh.sh" > "$BRIDGE_DIR/wp-host-bridge-refresh.sh"
    chmod 0755 "$BRIDGE_DIR/wp-host-bridge-refresh.sh"
    left="$(grep -c '@[A-Z_][A-Z_]*@' "$BRIDGE_DIR/wp-host-bridge-refresh.sh" || true)"
    if bash -n "$BRIDGE_DIR/wp-host-bridge-refresh.sh" 2>/dev/null && [[ "$left" == "0" ]]; then
      ok "refresh script renders (no leftover @TOKENS@)" "bash -n clean"
    else
      bad "refresh script renders (no leftover @TOKENS@)" "$left token(s) left; see $BRIDGE_DIR"
    fi

    # Only the two host-side commands are stubbed: `incus list` (no Incus here)
    # and `systemctl --user restart` (no user manager here).
    STUB="$RUNDIR/bin"; mkdir -p "$STUB"
    printf '#!/usr/bin/env bash\ncat "%s/container-ip.csv"\n' "$RUNDIR" > "$STUB/incus"
    printf '#!/usr/bin/env bash\ncase "$*" in *"restart wp-host-bridge"*) : > "%s/restarted" ;; esac\nexit 0\n' "$RUNDIR" > "$STUB/systemctl"
    chmod +x "$STUB/incus" "$STUB/systemctl"

    write_conf() {
      printf 'WP_BRIDGE_LISTEN=%s:%s\nWP_BRIDGE_UPSTREAM=%s:%s\n' \
             "$LAN_IP" "$DIAL_PORT" "$1" "$PROXY_PORT" > "$CONF_FILE"
    }
    run_refresh() {
      HOME="$RUNDIR/home" PATH="$STUB:$PATH" WP_VERIFY_RESTARTED="$RUNDIR/restarted" \
        bash "$BRIDGE_DIR/wp-host-bridge-refresh.sh" > "$RUNDIR/refresh-$1.log" 2>&1
    }

    # (a) nothing moved: a tick must not churn the config or restart the bridge
    printf '%s\n' "$PROXY_IP" > "$RUNDIR/container-ip.csv"
    write_conf "$PROXY_IP"
    run_refresh same
    if grep -q "upstream changed" "$RUNDIR/refresh-same.log"; then
      bad "a no-op tick changes nothing" "$(head -2 "$RUNDIR/refresh-same.log" | tr '\n' ' ')"
    else
      ok "a no-op tick (same address) changes nothing" "$(head -1 "$RUNDIR/refresh-same.log" 2>/dev/null || echo silent)"
    fi

    # (b) the container moved: bridge.env repoints and the restart is issued
    printf '%s\n' "$moved" > "$RUNDIR/container-ip.csv"
    run_refresh moved
    newup="$(sed -n 's/^WP_BRIDGE_UPSTREAM=//p' "$CONF_FILE")"
    [[ "$newup" == "$moved:$PROXY_PORT" ]] \
      && ok "a moved address rewrites bridge.env" "-> $newup" \
      || bad "a moved address rewrites bridge.env" "bridge.env says '$newup', wanted $moved:$PROXY_PORT"
    if [[ -f "$RUNDIR/restarted" ]]; then
      ok "a moved address restarts the bridge" "via systemctl --user (stubbed: no user manager here)"
    else
      bad "a moved address restarts the bridge" "no restart issued: $(head -3 "$RUNDIR/refresh-moved.log" | tr '\n' ' ')"
    fi

    # (c) a relay started from that config follows the moved address. The
    # stand-in proxy answers on every local address (a real recreated container
    # would have lost the old one), so what is under test is the repointing and
    # the relay dialling what bridge.env now says.
    kill "$BRIDGE_PID" 2>/dev/null || true
    start_bridge "$moved:$PROXY_PORT" || bad "relaunch at the moved address" "bridge did not come back"
    got="$(https_code /api/health)"
    [[ "$got" == "200" ]] && ok "traffic follows the moved address" "200 via $moved:$PROXY_PORT" \
                         || bad "traffic follows the moved address" "got '$got'"

    # (d) the timer's own certificate check passes on this published origin
    probe_out="$("$PY" "$BRIDGE_DIR/wp-host-bridge.py" --probe "$DIAL_HOST:$DIAL_PORT" \
                   --probe-ca "$CA" --probe-name "$DIAL_HOST" 2>&1)"
    if printf '%s\n' "$probe_out" | grep -q "verified  *ok"; then
      ok "the timer's certificate probe passes" "$(printf '%s\n' "$probe_out" | sed -n 's/^  https  *//p' | head -1)"
    else
      bad "the timer's certificate probe passes" "$(printf '%s\n' "$probe_out" | tr '\n' ' ')"
    fi
  fi
else
  skip "address move" "external mode"
fi

# ---------------------------------------------------------------------------
echo
echo "9. bridge counters after the whole run"
if [[ $external -eq 0 && -f "$RUNDIR/bridge-status.json" ]]; then
  # The relay is restarted during the run, so its counters restart too: drive a
  # few requests through the *current* one and wait for its next dump (10s).
  for _ in 1 2 3; do https_code /api/health >/dev/null; done
  "$PY" - "$DIAL_HOST" "$DIAL_PORT" <<'PY'
import socket, sys
try:
    s = socket.create_connection((sys.argv[1], int(sys.argv[2])), 4)
    s.sendall(b"GET /api/health HTTP/1.1\r\nHost: x\r\n\r\n")
    s.close()
except OSError:
    pass
PY
  sleep 11
  "$PY" - "$RUNDIR/bridge-status.json" <<'PY'
import json, sys
c = json.load(open(sys.argv[1]))
line = ("accepted=%d active=%d denied_acl=%d denied_notls=%d upstream_errors=%d "
        "up=%dB down=%dB uptime=%.1fs" % (c["accepted"], c["active"], c["denied_acl"],
                                          c["denied_notls"], c["upstream_errors"],
                                          c["bytes_to_upstream"], c["bytes_to_client"],
                                          c["uptime_seconds"]))
print("  ok    %-46s %s" % ("counters", line))
# upstream_errors>0 is expected: the harness deliberately killed the proxy and the
# relay while clients were connecting. What must hold is that traffic flowed and
# the refusals were counted rather than swallowed.
if c["accepted"] < 3:
    raise SystemExit("fewer than 3 connections relayed on the current process")
PY
  [[ $? -eq 0 ]] || bad "counters look sane" "see above"
  refused="$("$PY" -c "import json;print(json.load(open('$RUNDIR/bridge-status.json'))['denied_notls'])" 2>/dev/null)"
  [[ "${refused:-0}" -ge 1 ]] && ok "the cleartext probe was counted as denied_notls" "$refused" \
                             || note "denied_notls=0 on the current process: the cleartext refusal happened on an earlier one (unit-tested)"
else
  skip "counters" "no status file for this run"
fi

echo
[[ $fail -eq 0 ]] && echo "verify-bridge: all checks passed" || echo "verify-bridge: FAILURES above"
exit $fail
