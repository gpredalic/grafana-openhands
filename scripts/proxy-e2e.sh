#!/usr/bin/env bash
# End-to-end checks for the TLS reverse proxy in front of a loopback collector.
#
# Verifies the parts that are easy to get wrong and hard to notice:
#   - agent ingest auth through the proxy (header token / legacy ?token= / bad token)
#   - node tokens are never logged in the clear, in the access log *or* in the
#     proxy's process log (an unmatched Host header takes Caddy's default logger)
#   - WSS upgrade works and the hello frame carries per-node backfill
#
# Usage:
#   scripts/proxy-e2e.sh [--base https://localhost:8543] [--collector http://127.0.0.1:8090]
#                        [--ca ~/.local/share/workstation-pulse/ca/workstation-pulse-ca.crt]
#                        [--node <id>] [--access-log <path>] [--process-log <path>]
#                        [--token <agent-token> | --rotate-token]
#
# The auth matrix needs a node's agent token, and tokens are write-only, so pass
# --token (the value the agent is configured with) or --rotate-token to mint one.
# Rotating invalidates any agent already pushing with the old token, so it is never
# done implicitly; if both flags are given, --rotate-token wins and the new value
# is used for the rest of the run.
set -uo pipefail

BASE="https://localhost:8543"
COLLECTOR="http://127.0.0.1:8090"
CA="${HOME}/.local/share/workstation-pulse/ca/workstation-pulse-ca.crt"
NODE=""
ACCESS_LOG=""
PROCESS_LOG=""
TOKEN=""
ROTATE=0

while [ $# -gt 0 ]; do
  case "$1" in
    --base) BASE="$2"; shift 2;;
    --collector) COLLECTOR="$2"; shift 2;;
    --ca) CA="$2"; shift 2;;
    --node) NODE="$2"; shift 2;;
    --access-log) ACCESS_LOG="$2"; shift 2;;
    --process-log) PROCESS_LOG="$2"; shift 2;;
    --token) TOKEN="$2"; shift 2;;
    --rotate-token) ROTATE=1; shift;;
    -h|--help) sed -n '2,15p' "$0"; exit 0;;
    *) echo "unknown argument: $1" >&2; exit 2;;
  esac
done

CURL=(curl -sS --max-time 15)
if [ -f "$CA" ]; then CURL+=(--cacert "$CA"); else
  echo "note: no CA bundle at $CA — TLS verification will fail unless the root is trusted" >&2
fi

fail=0
ok()   { printf '  ok    %s\n' "$1"; }
bad()  { printf '  FAIL  %s\n' "$1"; fail=1; }
note() { printf '  note  %s\n' "$1"; }

[ -z "$NODE" ] && NODE=$("${CURL[@]}" "$COLLECTOR/api/nodes" | python3 -c 'import json,sys; print(json.load(sys.stdin)["nodes"][0]["id"])')
echo "proxy=$BASE collector=$COLLECTOR node=$NODE"

# Health through the proxy (this is what proves cert + upstream wiring).
code=$("${CURL[@]}" -o /dev/null -w '%{http_code}' "$BASE/api/health")
[ "$code" = 200 ] && ok "GET $BASE/api/health -> 200" || bad "GET $BASE/api/health -> $code"

# A proxy that only forwards GET breaks agent ingest. Probe with an unauthenticated
# push: 403 proves the POST reached the collector, without mutating the registry.
code=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/api/agent/push?node_id=$NODE" \
       -H 'content-type: application/json' -d "{\"node_id\":\"$NODE\",\"sections\":{}}")
case "$code" in
  403) ok "POST through proxy reaches collector -> 403 (auth enforced)";;
  404|405) bad "POST through proxy -> $code (proxy/route not forwarding POST)";;
  *) note "POST through proxy -> $code";;
esac

if [ "$ROTATE" = 1 ]; then
  # Honour the flag even when --token was also given: silently skipping rotation
  # makes a run look like it verified rotation when it verified nothing.
  [ -n "$TOKEN" ] && note "--rotate-token overrides the supplied --token for $NODE"
  TOKEN=$("${CURL[@]}" -X POST "$BASE/api/nodes/$NODE/token" | python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])')
  note "rotated $NODE's agent token — restart any agent that was pushing with the old one"
fi
NOW=$(date +%s)
BODY="{\"node_id\":\"$NODE\",\"ts\":$NOW,\"sections\":{}}"

if [ -n "$TOKEN" ]; then
  code=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/api/agent/push?node_id=$NODE" -H 'content-type: application/json' -H "X-Node-Token: $TOKEN" -d "$BODY")
  [ "$code" = 200 ] && ok "agent push, bearer header -> 200" || bad "agent push, bearer header -> $code"

  code=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/api/agent/push?node_id=$NODE&token=$TOKEN" -H 'content-type: application/json' -d "$BODY")
  [ "$code" = 200 ] && ok "agent push, legacy ?token= -> 200" || bad "agent push, legacy ?token= -> $code"

  code=$("${CURL[@]}" -o /dev/null -w '%{http_code}' -X POST "$BASE/api/agent/push?node_id=$NODE" -H 'content-type: application/json' -H "X-Node-Token: definitely-wrong" -d "$BODY")
  [ "$code" = 403 ] && ok "agent push, wrong token -> 403" || bad "agent push, wrong token -> $code (expected 403)"
else
  note "no --token/--rotate-token: auth matrix + log-secrecy checks skipped"
fi

# Log secrecy: neither the token value nor the raw query may reach the access log.
if [ -z "$ACCESS_LOG" ]; then
  for cand in "${HOME}/.local/state/workstation-pulse/caddy/access.log" /var/log/caddy/workstation-pulse.access.log; do
    [ -f "$cand" ] && ACCESS_LOG="$cand" && break
  done
fi
if [ -n "$TOKEN" ] && [ -n "$ACCESS_LOG" ] && [ -f "$ACCESS_LOG" ]; then
  hits=$(grep -cF -- "$TOKEN" "$ACCESS_LOG" || true)
  [ "$hits" = 0 ] && ok "no raw token in $ACCESS_LOG" || bad "$hits raw token value(s) in $ACCESS_LOG"
  hdrs=$(grep -cF -- '"headers"' "$ACCESS_LOG" || true)
  [ "$hdrs" = 0 ] && ok "no header map in $ACCESS_LOG" || bad "$hdrs records log the full header map"
else
  [ -n "$TOKEN" ] && note "no access log found (pass --access-log) — log secrecy unchecked"
fi

# Create the record the default logger would receive: a push whose Host header
# matches no site. It must be refused routing-wise and scrubbed log-wise.
if [ -n "$TOKEN" ]; then
  unmatched_host="wp-e2e-unmatched.invalid:${BASE##*:}"
  # --http1.1 is required: over HTTP/2 curl sends :authority from the URL and the
  # explicit Host header is ignored, so the no-match route would never be taken.
  ucode=$("${CURL[@]}" --http1.1 -o /dev/null -w '%{http_code}' -X POST "$BASE/api/agent/push?node_id=$NODE" \
          -H "Host: $unmatched_host" -H 'content-type: application/json' \
          -H "X-Node-Token: $TOKEN" -d "$BODY" 2>/dev/null || echo 000)
  note "push with Host: $unmatched_host -> $ucode (0 bytes back is Caddy's no-match answer)"
fi

# The process log is a second leak path, and the easier one to miss: a request
# whose Host matches no site is logged by Caddy's *default* logger (stderr, i.e.
# the journal or the stack's proxy.log) with the full request header map, and the
# site block's `log` filter does not apply to it. Measured on Caddy 2.9.1 against
# the config before the global log block was added: an X-Node-Token push to a Host
# the proxy did not serve wrote the credential there in clear, while every check
# above still passed.
if [ -z "$PROCESS_LOG" ]; then
  for cand in "${HOME}/.local/state/workstation-pulse/proxy.log" \
              "${HOME}/.local/state/workstation-pulse/caddy/proxy.log"; do
    [ -f "$cand" ] && PROCESS_LOG="$cand" && break
  done
fi
if [ -n "$TOKEN" ] && [ -n "$PROCESS_LOG" ] && [ -f "$PROCESS_LOG" ]; then
  phits=$(grep -cF -- "$TOKEN" "$PROCESS_LOG" || true)
  [ "$phits" = 0 ] && ok "no raw token in $PROCESS_LOG" \
    || bad "$phits raw token value(s) in $PROCESS_LOG — Caddy's default logger needs the global log block (deploy/reverse-proxy/Caddyfile)"
elif [ -n "$TOKEN" ]; then
  note "no process log found (pass --process-log, or grep 'journalctl -u caddy') — that path unchecked"
fi

# WSS upgrade + backfill.
if python3 -c 'import websockets' 2>/dev/null; then
  BASE="$BASE" CA="$CA" NODE="$NODE" python3 - <<'PY'
import asyncio, json, os, ssl, sys
import websockets

base, ca, node = os.environ["BASE"], os.environ["CA"], os.environ["NODE"]
uri = base.replace("http", "ws", 1) + "/ws/telemetry?window=900"
ctx = ssl.create_default_context(cafile=ca) if os.path.exists(ca) else ssl._create_unverified_context()

async def main():
    # The client is registered with the hub before hello is computed, so a tick can
    # legitimately arrive first. Assert both frames arrive and are well-formed, not
    # an ordering the server never promised.
    hello = tick = None
    async with websockets.connect(uri, ssl=ctx) as ws:
        for _ in range(6):
            try:
                frame = json.loads(await asyncio.wait_for(ws.recv(), timeout=15))
            except asyncio.TimeoutError:
                break
            if frame.get("type") == "hello" and hello is None:
                hello = frame
            elif frame.get("type") == "tick" and tick is None:
                tick = frame
            if hello and tick:
                break
    assert hello, "no hello frame over wss"
    data = hello["data"]
    backfill = data.get("backfill") or {}
    ids = [n["id"] for n in data.get("nodes", [])]
    assert node in ids, f"{node} missing from hello nodes {ids}"
    blob = backfill.get(node) or {}
    assert blob.get("snapshot"), f"no snapshot backfill for {node}"
    assert tick and tick["data"].get("snapshots"), "no tick frame with snapshots over wss"
    print(f"  ok    wss hello: nodes={ids} backfill={len(backfill)} "
          f"series={len(blob.get('points') or {})} window={data.get('window')}s, "
          f"tick has {len(tick['data']['snapshots'])} snapshots")

asyncio.run(main())
PY
  [ $? -eq 0 ] || bad "wss upgrade / backfill"
else
  note "python 'websockets' not installed — WSS unchecked"
fi

[ "$fail" = 0 ] && echo "proxy-e2e: all checks passed" || echo "proxy-e2e: FAILURES above"
exit $fail
