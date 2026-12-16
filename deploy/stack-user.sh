#!/usr/bin/env bash
# Workstation Pulse — rootless stack control. No sudo; nothing outside $HOME.
#
#   ./deploy/stack-user.sh start   [collector|proxy|agent|all]
#   ./deploy/stack-user.sh stop    [collector|proxy|agent|all]
#   ./deploy/stack-user.sh restart [collector|proxy|agent|all]
#   ./deploy/stack-user.sh status
#   ./deploy/stack-user.sh logs    [collector|proxy|agent]
#
# Two runtimes, same paths and same commands:
#   * systemd *user* units (~/.config/systemd/user, driven with systemctl --user)
#     when a user manager exists — this is the supported, restart-on-boot path,
#     paired with `loginctl enable-linger "$WP_USER"`;
#   * nohup + PID files under ~/.local/state/workstation-pulse when it does not
#     (containers, minimal images). Same ports, same files, no root required.
#
# Layout (created by deploy/install-user.sh):
#   ~/.config/workstation-pulse/Caddyfile   proxy config
#   ~/.config/workstation-pulse/env         optional secrets, mode 0600
#   ~/.local/share/workstation-pulse/       collector code + SQLite DB + Caddy state
#                                           (Caddy's local CA lives under here)
#   ~/.local/state/workstation-pulse/       logs, pid files
set -uo pipefail
# Owner-only by default, matching UMask=0077 in the systemd units: the SQLite DB
# holds BMC passwords and node tokens, and logs echo collector internals.
umask 077

HOME_DIR="${HOME:?HOME is not set}"
# $USER is a login-shell convenience, not an exported variable: cron, systemd units
# and `env -i` shells leave it unset, which would abort a `set -u` script.
WP_USER="${USER:-$(id -un)}"
REPO="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=lib/venv.sh
. "$REPO/deploy/lib/venv.sh"
# shellcheck source=lib/caddy-compat.sh
. "$REPO/deploy/lib/caddy-compat.sh"
WP_VENV_LOG_PREFIX="[stack]"

CONF="$HOME_DIR/.config/workstation-pulse"
STATE="$HOME_DIR/.local/state/workstation-pulse"
SHARE="$HOME_DIR/.local/share/workstation-pulse"

# Ports/paths recorded by install-user.sh keep the fallback runtime and the user
# units in agreement (a non-default --collector-port must not fall back to 8090).
if [[ -f "$HOME_DIR/.config/workstation-pulse/stack.env" ]]; then
  # Defaults, not overrides: an explicitly passed WP_NODE_ID=... on the command
  # line must win over the recorded value, so only unset keys are applied.
  while IFS='=' read -r k v; do
    [[ "$k" == WP_* ]] || continue
    [[ -n "${!k:-}" ]] || export "$k=$v"
  done < "$HOME_DIR/.config/workstation-pulse/stack.env"
fi

COLLECTOR_PORT="${WP_COLLECTOR_PORT:-8090}"
PROXY_PORT="${WP_PROXY_PORT:-8443}"
# Plain-HTTP LAN listener port (the {$WP_HTTP_PORT:...} site in the Caddyfile).
# Recorded by install-user.sh in stack.env; browsers dial http://<lan-ip>:<port>
# for the collector's /api/* and /ws/* without importing the local CA.
HTTP_PORT="${WP_HTTP_PORT:-8544}"
NODE_ID="${WP_NODE_ID:-$(hostname)}"

# A user manager is usable only if its socket exists and the bus answers.
have_user_systemd() {
  command -v systemctl >/dev/null 2>&1 || return 1
  [[ -d "/run/user/$(id -u)" ]] || return 1
  systemctl --user show-environment >/dev/null 2>&1
}
units_installed() { [[ -f "$HOME_DIR/.config/systemd/user/workstation-pulse.service" ]]; }

uses_systemd() { have_user_systemd && units_installed; }

find_caddy() {
  local c
  for c in "${WP_CADDY_BIN:-}" "$HOME_DIR/.local/bin/caddy" /usr/local/bin/caddy /usr/bin/caddy; do
    [[ -n "$c" && -x "$c" ]] && { echo "$c"; return 0; }
  done
  # Last resort: a distro binary installed by root. The proxy process still runs
  # unprivileged and keeps all state under $HOME, so this is fine.
  c="$(command -v caddy 2>/dev/null || true)"
  [[ -n "$c" ]] && { echo "$c"; return 0; }
  return 1
}

# -------------------------------------------------------------------- env sets
# Caddy keeps its CA, issued certs, autosave and state under $HOME via XDG.
caddy_env() {
  export XDG_DATA_HOME="$SHARE"
  export XDG_CONFIG_HOME="$CONF"
  export XDG_STATE_HOME="$STATE"
  export WP_ACCESS_LOG="$STATE/caddy/access.log"
  mkdir -p "$STATE/caddy"
}
collector_env() {
  export WP_HOST=127.0.0.1 WP_PORT="$COLLECTOR_PORT"
  export WP_DB_PATH="$SHARE/workstation-pulse.db"
  export WP_FRONTEND_DIST="${WP_PREFIX:-$REPO}/frontend/dist"
  export WP_REQUIRE_NODE_TOKEN="${WP_REQUIRE_NODE_TOKEN:-1}"
  # Defaults, not overrides: an explicit WP_REQUIRE_NODE_TOKEN=... on the command
  # line must not be silently replaced by a recorded value (that key gates ingest auth).
  if [[ -f "$CONF/env" ]]; then
    while IFS='=' read -r k v; do
      [[ "$k" == WP_* ]] || continue
      [[ -n "${!k:-}" ]] || export "$k=$v"
    done < "$CONF/env"
  fi
}

# ---------------------------------------------------------------- pid helpers
pid_of() { # $1 = name -> prints pid if alive
  local f="$STATE/$1.pid" p
  [[ -f "$f" ]] || return 1
  p="$(cat "$f" 2>/dev/null || true)"
  [[ -n "$p" ]] || return 1
  if kill -0 "$p" 2>/dev/null; then echo "$p"; return 0; fi
  rm -f "$f"; return 1
}

spawn() { # $1 name, $2 log, then the command to run in the foreground
  local name="$1" log="$2"; shift 2
  if pid_of "$name" >/dev/null; then
    echo "[stack] $name already running (pid $(pid_of "$name"))"; return 0
  fi
  mkdir -p "$(dirname "$log")" "$STATE"
  setsid "$@" >"$log" 2>&1 < /dev/null &
  local pid=$!
  echo "$pid" > "$STATE/$name.pid"
  sleep 2
  if pid_of "$name" >/dev/null; then
    echo "[stack] $name started (pid $pid) log=$log"
  else
    echo "[stack] $name FAILED to start; last lines of $log:" >&2
    tail -15 "$log" >&2
    rm -f "$STATE/$name.pid"
    return 1
  fi
}

halt() { # $1 name
  local name="$1" p
  if p="$(pid_of "$name")"; then
    kill "$p" 2>/dev/null || true
    for _ in 1 2 3 4 5 6; do kill -0 "$p" 2>/dev/null || break; sleep 0.5; done
    kill -9 "$p" 2>/dev/null || true
    echo "[stack] $name stopped"
  else
    echo "[stack] $name was not running"
  fi
  rm -f "$STATE/$name.pid"
}

# ---------------------------------------------------------------- per-service
start_collector() {
  if uses_systemd; then systemctl --user start workstation-pulse; return; fi
  collector_env
  # spawn (not a bare `&` subshell): the child must not inherit this script's
  # stdout, otherwise a caller piping our output waits for the process to exit.
  local prefix="${WP_PREFIX:-$REPO}" py
  # Same interpreter the install chose (stack.env's WP_PYTHON, else the venv it
  # built, else the explicit WP_PYTHON). `python3` here would start the collector
  # on packages this project did not install — or fail outright on a PEP 668 host
  # where the system interpreter has none of them.
  py="$(wp_resolve_python "$prefix")"
  if [[ ! -x "$py" ]] && command -v "$py" >/dev/null 2>&1; then py="$(command -v "$py")"; fi
  if [[ ! -x "$py" ]]; then
    echo "[stack] collector interpreter '$py' is not executable — re-run ./deploy/install-user.sh" >&2
    return 1
  fi
  spawn collector "$STATE/collector.log" \
    bash -c 'cd "$1" && exec "$3" -m uvicorn app.main:app --host 127.0.0.1 --port "$2" --no-server-header --proxy-headers --forwarded-allow-ips 127.0.0.1' \
    _ "$prefix/backend" "$COLLECTOR_PORT" "$py"
}

start_proxy() {
  if uses_systemd; then systemctl --user start workstation-pulse-proxy; return; fi
  local cf="$CONF/Caddyfile" cb
  if [[ ! -f "$cf" ]]; then
    echo "[stack] no $cf — run ./deploy/install-user.sh first" >&2; return 1
  fi
  if ! cb="$(find_caddy)"; then
    echo "[stack] no caddy binary. Options:" >&2
    echo "  a) put a pinned static Caddy in ~/.local/bin/caddy  (no root needed)" >&2
    echo "  b) skip the proxy: WP_TLS=1 ./run.sh   (self-signed TLS on the collector)" >&2
    echo "  c) set WP_CADDY_BIN=/path/to/caddy and re-run" >&2
    return 1
  fi
  caddy_env
  "$cb" validate --config "$cf" >/dev/null || {
    echo "[stack] Caddyfile failed validation (caddy $("$cb" version 2>/dev/null | head -1))" >&2; return 1; }
  # Do not start a proxy whose log scrubbing this release cannot honour: the
  # collector would be fronted by a process writing node tokens to proxy.log.
  wp_caddy_gate "$cb" "$cf" || { echo "[stack] refusing to start the proxy: log scrubbing not verified" >&2; return 1; }
  spawn proxy "$STATE/proxy.log" "$cb" run --config "$cf" --adapter caddyfile
}

start_agent() {
  if uses_systemd; then systemctl --user start "workstation-pulse-agent@$NODE_ID"; return; fi
  local envf="$CONF/agent.env"
  if [[ -f "$envf" ]]; then
    # Defaults, not overrides — the same precedence rule as stack.env. A hard
    # `set -a; . file` silently wins over an explicit WP_NODE_TOKEN=... and then
    # every push 403s with a stale token.
    while IFS='=' read -r k v; do
      [[ "$k" == WP_* ]] || continue
      [[ -n "${!k:-}" ]] || export "$k=$v"
    done < "$envf"
  fi
  if [[ -z "${WP_SERVER:-}" ]]; then
    # Same-host installs already know their proxy origin from stack.env, so use it
    # rather than failing; a sub-node must be pointed at the collector explicitly.
    if cb="$(find_caddy 2>/dev/null)" && [[ -f "$CONF/Caddyfile" ]]; then
      export WP_SERVER="https://localhost:$PROXY_PORT"
      echo "[stack] WP_SERVER unset — defaulting to this host's proxy: $WP_SERVER"
    else
      echo "[stack] WP_SERVER is unset — the agent needs the collector origin." >&2
      echo "[stack] add it to $envf (see install-user.sh output) and retry." >&2
      return 1
    fi
  fi
  spawn agent "$STATE/agent.log" python3 "$REPO/backend/agent/host-agent.py" \
    --node-id "$NODE_ID" --no-serve
}

stop_target() {
  local t="$1"
  if uses_systemd; then
    case "$t" in
      collector) systemctl --user stop workstation-pulse ;;
      proxy)     systemctl --user stop workstation-pulse-proxy ;;
      agent)     systemctl --user stop "workstation-pulse-agent@$NODE_ID" ;;
    esac
    return
  fi
  halt "$t"
}

show_status() {
  echo "[stack] runtime: $(uses_systemd && echo 'systemd --user' || echo 'nohup (no user manager)')"
  if uses_systemd; then
    systemctl --user --no-pager --value -p ActiveState -p SubState -p MainPID \
      workstation-pulse workstation-pulse-proxy 2>/dev/null | sed 's/^/  /'
    systemctl --user is-enabled workstation-pulse workstation-pulse-proxy 2>/dev/null | sed 's/^/  enabled: /'
    loginctl show-user "$WP_USER" -p Linger 2>/dev/null | sed 's/^/  /'
  else
    for n in collector proxy agent; do
      if p="$(pid_of $n)"; then printf "  %-9s running pid %s\n" "$n" "$p"
      else printf "  %-9s stopped\n" "$n"; fi
    done
  fi
  echo "  ---- endpoints ----"
  curl -s -m 3 -o /dev/null -w "  http  collector 127.0.0.1:$COLLECTOR_PORT -> %{http_code}\n" \
    "http://127.0.0.1:$COLLECTOR_PORT/api/health" || true
  curl -sk -m 3 -o /dev/null -w "  https proxy     localhost:$PROXY_PORT -> %{http_code}\n" \
    "https://localhost:$PROXY_PORT/api/health" || true
  curl -s -m 3 -o /dev/null -w "  http  proxy     localhost:$HTTP_PORT -> %{http_code}\n" \
    "http://localhost:$HTTP_PORT/api/health" || true
}

show_logs() {
  local t="${1:-collector}"
  if uses_systemd; then
    local u=workstation-pulse
    [[ "$t" == proxy ]] && u=workstation-pulse-proxy
    [[ "$t" == agent ]] && u="workstation-pulse-agent@$NODE_ID"
    journalctl --user -u "$u" -n 120 --no-pager
  else
    tail -n 80 -f "$STATE/$t.log"
  fi
}

usage() { sed -n '2,26p' "$0" | sed 's/^# \{0,1\}//'; }

CMD="${1:-status}"
TARGET="${2:-all}"
case "$CMD" in
  -h|--help|help) usage; exit 0 ;;
esac

targets_for() {
  case "$1" in
    all) echo "collector proxy" ;;
    collector|proxy|agent) echo "$1" ;;
    *) echo "[stack] unknown target: $1" >&2; return 2 ;;
  esac
}

case "$CMD" in
  start)
    for t in $(targets_for "$TARGET"); do start_$t || exit 1; done ;;
  stop)
    for t in $(targets_for "$TARGET"); do stop_target "$t"; done ;;
  restart)
    for t in $(targets_for "$TARGET"); do stop_target "$t"; done
    sleep 1
    for t in $(targets_for "$TARGET"); do start_$t || exit 1; done ;;
  status) show_status ;;
  logs) show_logs "$TARGET" ;;
  *) echo "[stack] unknown command: $CMD" >&2; usage; exit 2 ;;
esac
