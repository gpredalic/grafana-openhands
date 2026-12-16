#!/usr/bin/env bash
# Workstation Pulse — one-command startup.
#
#   ./run.sh                build the frontend, start FastAPI on :8090 (serves UI + API + WS)
#   WP_TLS=1 ./run.sh       same, but https + wss with a self-signed cert (quick fallback when
#                           no reverse proxy is set up — prefer deploy/reverse-proxy/)
#   ./run.sh dev            backend on :8090 + Vite dev server on :5273 (HMR, proxies /api and /ws)
#   ./run.sh agent [id]     run the standalone host-agent on this machine (default node id: hostname)
#   WP_SERVER=https://host:8443 WP_NODE_TOKEN=… ./run.sh agent id   agent -> TLS proxy
#
# Production deployment (HTTPS/WSS in front of a loopback-only collector):
#   sudo ./deploy/install.sh              # Caddy + systemd units, one command
#   see deploy/reverse-proxy/ and deploy/*.service
#   ./run.sh build          build the frontend only
#   ./run.sh test           backend unit tests + Canvas App tests
#   ./run.sh stop           stop any Workstation Pulse backend/agent started by this script
#
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND="$ROOT/backend"
FRONTEND="$ROOT/frontend"
PORT="${WP_PORT:-8090}"
# Loopback by default: the collector is unauthenticated, so it is exposed to a
# browser through the TLS reverse proxy (deploy/reverse-proxy/), never directly.
# Override for container networks where the browser's host maps a port through.
HOST="${WP_HOST:-127.0.0.1}"
# Container detection: a sandbox address is not a LAN address, and only the host
# publishing the port decides whether either is reachable from a browser.
if [ -z "${WP_IN_CONTAINER:-}" ] && { [ -f /.dockerenv ] || grep -qaE "docker|kubepods|containerd" /proc/1/cgroup 2>/dev/null; }; then
  WP_IN_CONTAINER=1
fi
RUN_DIR="$ROOT/.run"
CERT_DIR="$BACKEND/certs"
LOG_DIR="$ROOT/logs"
# shellcheck source=deploy/lib/venv.sh
. "$ROOT/deploy/lib/venv.sh"
WP_VENV_LOG_PREFIX="[wp]"
# Prefer an environment that already exists — the venv an install built next to
# this run.sh, or the one under ~/.local/share/workstation-pulse — before falling
# back to the system interpreter, so `./run.sh` in a deployed tree runs the same
# packages the units do instead of whatever the distro happens to ship.
PY="${WP_PYTHON:-$(wp_resolve_python "$ROOT")}"
VENV_DIR="${WP_VENV:-$ROOT/.venv}"

mkdir -p "$RUN_DIR" "$LOG_DIR"

log()  { printf '\033[1;36m[wp]\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m[wp]\033[0m %s\n' "$*"; }
die()  { printf '\033[1;31m[wp]\033[0m %s\n' "$*" >&2; exit 1; }

ensure_python_deps() {
  command -v "$PY" >/dev/null || die "$PY not found. Install Python 3.12+."
  if wp_deps_importable "$PY"; then
    return 0
  fi
  # The system interpreter has no dependencies. On Ubuntu 24.04 / Debian 12 it is
  # also EXTERNALLY-MANAGED (PEP 668): `pip install` there, with or without
  # --user, is refused with "error: externally-managed-environment", so the old
  # fallback below could not work on the user's own workstation. Build a repo-local
  # venv instead (pip exempts a running venv from the PEP 668 check).
  if wp_python_is_externally_managed "$PY" || [[ "${WP_USE_VENV:-0}" = "1" ]]; then
    log "python deps missing and $PY is externally managed (PEP 668) — using an isolated venv"
    wp_venv_create "$VENV_DIR" "$BACKEND/requirements.txt" || die "could not build $VENV_DIR"
    PY="$(wp_venv_python "$VENV_DIR")"
    log "backend python: $PY"
    return 0
  fi
  log "installing backend dependencies ($BACKEND/requirements.txt)"
  "$PY" -m pip install -q -r "$BACKEND/requirements.txt" || die "pip install failed"
}

ensure_node() {
  command -v npm >/dev/null || die "npm not found — install Node.js 20+ to build the UI"
}

build_frontend() {
  # Node is only needed to (re)build the SPA. An existing dist/ is enough to run,
  # so a collector-only host with no toolchain still starts.
  if ! command -v npm >/dev/null; then
    if [ -f "$FRONTEND/dist/index.html" ]; then
      warn "npm not found — serving the existing frontend/dist build"
      return 0
    fi
    warn "npm not found and no frontend/dist — starting API + WebSocket only"
    warn "the dashboard UI needs a build; see README.md (or install Node 20+ and re-run)"
    return 0
  fi
  if [ ! -d "$FRONTEND/node_modules" ]; then
    log "npm install (first run)"
    (cd "$FRONTEND" && npm install --no-audit --no-fund) || die "npm install failed"
  fi
  log "building frontend (vite)"
  (cd "$FRONTEND" && npm run build) || die "frontend build failed"
}

# Detach fully: the server must outlive the shell that started it (run.sh is
# often invoked from a CI/agent session that tears down its process group).
detach() {
  local logfile="$1" pidfile="$2"; shift 2
  if command -v setsid >/dev/null; then
    setsid nohup "$@" > "$logfile" 2>&1 < /dev/null &
  else
    nohup "$@" > "$logfile" 2>&1 < /dev/null &
  fi
  echo $! > "$pidfile"
  disown 2>/dev/null || true
}

lan_ips() {
  if command -v ip >/dev/null; then
    ip -4 -o addr show scope global 2>/dev/null | awk '{print $4}' | cut -d/ -f1
  else
    hostname -I 2>/dev/null | tr ' ' '\n' | grep -vE '^$'
  fi
}

# A secure page (https Agent Canvas, or the dashboard opened over https) is not
# allowed to open a ws:// socket, so TLS is the only way the live stream can
# reach those origins. Self-signed: the browser needs the cert accepted once.
ensure_tls() {
  mkdir -p "$CERT_DIR" || return 1
  local key="$CERT_DIR/wp-key.pem" crt="$CERT_DIR/wp-crt.pem"
  local san="DNS:localhost,IP:127.0.0.1,IP:::1" ip
  for ip in $(lan_ips); do san="$san,IP:$ip"; done
  if [ ! -f "$key" ] || [ ! -f "$crt" ] || ! openssl x509 -checkend 86400 -noout -in "$crt" >/dev/null 2>&1; then
    log "issuing self-signed certificate (SAN: $san)"
    openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 825 \
      -keyout "$key" -out "$crt" -subj "/CN=workstation-pulse" \
      -addext "subjectAltName=$san" >/dev/null 2>&1 || die "openssl could not issue a certificate"
  fi
  SSL_ARGS=(--ssl-keyfile "$key" --ssl-certfile "$crt")
  SCHEME="https"
}

port_in_use() {
  "$PY" - "$PORT" <<'PY'
import socket, sys
s = socket.socket()
s.settimeout(0.4)
sys.exit(0 if s.connect_ex(("127.0.0.1", int(sys.argv[1]))) == 0 else 1)
PY
}

start_backend() {
  cd "$BACKEND" || die "missing $BACKEND"
  if port_in_use; then
    if curl -fsSk "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1 \
      || curl -fsSk "https://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then
      log "reusing the Workstation Pulse backend already listening on :$PORT"
      return 0
    fi
    die "port $PORT is held by another process — set WP_PORT or free it"
  fi
  log "starting FastAPI on $SCHEME://$HOST:$PORT"
  detach "$LOG_DIR/backend.log" "$RUN_DIR/backend.pid" \
    "$PY" -m uvicorn app.main:app --host "$HOST" --port "$PORT" "${SSL_ARGS[@]}"
  for _ in $(seq 1 40); do
    if curl -fsSk "$SCHEME://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then
      log "backend healthy (pid $(cat "$RUN_DIR/backend.pid"))"
      return 0
    fi
    sleep 0.5
  done
  warn "backend did not answer /api/health in 20s — last log lines:"
  tail -20 "$LOG_DIR/backend.log"
  return 1
}

wait_ws() {
  log "checking /ws/telemetry stream"
  cd "$BACKEND" || return 1
  "$PY" - "$PORT" <<'PY' || warn "websocket check failed"
import asyncio, json, sys
port = sys.argv[1]
try:
    import websockets
except ImportError:
    print("websockets missing"); raise SystemExit(1)

async def main():
    scheme = "wss" if __import__("os").environ.get("WP_TLS") else "ws"
    async with websockets.connect(f"{scheme}://127.0.0.1:{port}/ws/telemetry?window=300",
                                  max_size=None,
                                  **({"ssl": __import__("ssl")._create_unverified_context()} if scheme == "wss" else {})) as ws:
        hello = json.loads(await asyncio.wait_for(ws.recv(), timeout=6))
        nodes = [n["id"] for n in hello["data"]["nodes"]]
        tick = json.loads(await asyncio.wait_for(ws.recv(), timeout=6))
        keys = {nid: len(s) for nid, s in tick["data"]["series"].items()}
        print(f"  ws open: nodes={nodes} series_per_node={keys}")
try:
    asyncio.run(main())
except Exception as exc:
    print(f"  ws check failed: {exc.__class__.__name__}: {exc}")
    raise SystemExit(1)
PY
}

stop_all() {
  for name in backend agent; do
    pidfile="$RUN_DIR/$name.pid"
    if [ -f "$pidfile" ]; then
      pid="$(cat "$pidfile")"
      if kill -0 "$pid" 2>/dev/null; then kill "$pid" 2>/dev/null && log "stopped $name (pid $pid)"; fi
      rm -f "$pidfile"
    fi
  done
  pkill -f "uvicorn app.main:app" 2>/dev/null || true
  pkill -f "host-agent.py" 2>/dev/null || true
  sleep 1
  log "done"
}

summary() {
  local nodes ips wsscheme line
  nodes="$(curl -fsSk "$SCHEME://127.0.0.1:$PORT/api/health" 2>/dev/null | "$PY" -c 'import json,sys; print(", ".join(json.load(sys.stdin)["nodes"]))' 2>/dev/null)"
  ips="$(lan_ips | tr '\n' ' ')"
  wsscheme="${SCHEME/http/ws}"
  printf '\n  Workstation Pulse is live (%s)\n' "$SCHEME"
  printf '  ─────────────────────────────────────────────\n'
  printf '  dashboard      %s://localhost:%s\n' "$SCHEME" "$PORT"
  printf '  api docs       %s://localhost:%s/docs\n' "$SCHEME" "$PORT"
  printf '  telemetry ws   %s://localhost:%s/ws/telemetry?window=900\n' "$wsscheme" "$PORT"
  printf '  nodes          %s\n' "${nodes:-none}"
  printf '  logs           %s\n' "$LOG_DIR/backend.log"
  printf '\n  Collector origin to paste into the Agent Canvas App:\n'
  printf '    %s://localhost:%s     (browser on this machine)\n' "$SCHEME" "$PORT"
  case "$HOST" in
    127.0.0.1|localhost|::1)
      # Bound to loopback on purpose, so the LAN addresses below are not reachable
      # directly. Point remote browsers at the TLS proxy instead of printing an
      # origin that only fails once you paste it.
      printf '    (collector is loopback-only: not reachable from another machine)\n'
      printf '    for remote browsers/Canvas, run the TLS proxy in deploy/reverse-proxy/:\n'
      for line in $ips; do
        printf '      https://%s:8443\n' "$line"
      done
      ;;
    *)
      # A container address is not a LAN address. Whether a browser can actually
      # use it depends entirely on the host publishing this port, which run.sh
      # cannot observe from inside, so label it unverified rather than claiming
      # an origin that may only fail once it is pasted.
      if [ -n "${WP_IN_CONTAINER:-}" ]; then
        for line in $ips; do
          printf '    %s://%s:%s     (UNVERIFIED: sandbox address, only works if the host publishes :%s)\n' "$SCHEME" "$line" "$PORT" "$PORT"
        done
      else
        for line in $ips; do
          printf '    %s://%s:%s     (browser on another machine)\n' "$SCHEME" "$line" "$PORT"
        done
      fi
      ;;
  esac
  printf '  ─────────────────────────────────────────────\n'
  printf '  Add a monitored host with one command (stdlib python3, no pip on the host):\n'
  printf '      curl -fsSL %s://<collector-origin>:%s/agent.py -o /tmp/host-agent.py\n' "$SCHEME" "$PORT"
  printf '        && WP_NODE_TOKEN=%s<from the modal>%s python3 /tmp/host-agent.py \\\n' "'" "'"
  printf '             --register --server <collector-origin> --node-id <id>\n'
  printf '  The modal mints the token and prints the finished line; the token is shown once.\n\n'
}


SCHEME="http"; SSL_ARGS=()
[ "${WP_TLS:-0}" = "1" ] && ensure_tls

case "${1:-start}" in
  start)
    ensure_python_deps
    build_frontend
    stop_all >/dev/null 2>&1 || true
    start_backend || die "backend failed to start"
    wait_ws
    summary
    ;;
  dev)
    ensure_python_deps
    ensure_node
    stop_all >/dev/null 2>&1 || true
    start_backend || die "backend failed to start"
    log "starting vite dev server on :5273 (proxies /api + /ws to :$PORT)"
    (cd "$FRONTEND" && npm install --no-audit --no-fund >/dev/null 2>&1; npm run dev) &
    echo $! > "$RUN_DIR/vite.pid"
    summary
    wait
    ;;
  build)
    build_frontend
    ;;
  agent)
    # host-agent.py is stdlib-only on purpose: a monitored machine needs no venv,
    # no pip and no package access, so this path deliberately does NOT call
    # ensure_python_deps (guarded by backend/tests/test_agent_stdlib_only.py).
    command -v "$PY" >/dev/null || die "$PY not found. Install Python 3.12+."
    node_id="${2:-$(hostname)}"
    # WP_SERVER wins: with the production layout the collector is loopback-only and
    # an agent on another machine must reach it through the https proxy instead.
    target="${WP_SERVER:-${SCHEME}://127.0.0.1:$PORT}"
    log "starting host-agent for node '$node_id' (serves :8091 on loopback, pushes to $target)"
    [ -n "${WP_NODE_TOKEN:-}" ] || warn "no WP_NODE_TOKEN: with WP_REQUIRE_NODE_TOKEN=1 the collector will refuse this node's push. Set the token from '+ Add Node / BMC' -> Rotate token."
    cd "$BACKEND/agent" || die "missing agent dir"
    detach "$LOG_DIR/agent.log" "$RUN_DIR/agent.pid" \
      "$PY" host-agent.py --node-id "$node_id" --server "$target" --port 8091
    log "agent pid $(cat "$RUN_DIR/agent.pid") — log $LOG_DIR/agent.log"
    ;;
  test)
    ensure_python_deps
    log "running backend unit tests (isolated temp database)"
    (cd "$BACKEND" && "$PY" -m unittest discover -s tests -t . )
    log "running Canvas App tests"
    (cd "$ROOT/apps/workstation-pulse" && npm run --silent test)
    ;;
  stop)
    stop_all
    ;;
  *)
    die "usage: ./run.sh [start|dev|build|agent [node-id]|test|stop]"
    ;;
esac
