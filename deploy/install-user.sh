#!/usr/bin/env bash
# Workstation Pulse — ROOTLESS install. One command, no sudo, nothing outside $HOME.
#
# Run from the repo root:
#   ./deploy/install-user.sh                       # collector + TLS proxy (Caddy)
#   ./deploy/install-user.sh --no-proxy            # collector only (WP_TLS=1 for https)
#   ./deploy/install-user.sh --proxy-port 9443
#   ./deploy/install-user.sh --agent-only          # host agent on a sub-node
#   ./deploy/install-user.sh --caddy /path/to/caddy
#   ./deploy/install-user.sh --with-agent <node>   # also run this host's agent
#   ./deploy/install-user.sh --no-venv             # use the system/user-site python
#                                                # instead of an isolated venv (only
#                                                # works where PEP 668 does not gate pip)
#
# What it does:
#   1. installs the collector under ~/.local/share/workstation-pulse, bound to
#      127.0.0.1:$COLLECTOR_PORT, SQLite DB + node tokens + BMC secrets under $HOME;
#   2. installs the TLS reverse proxy on an unprivileged port (default 8443), with
#      Caddy's config, state, logs and LOCAL CA all under $HOME;
#   3. installs systemd **user** units in ~/.config/systemd/user and enables them
#      via `systemctl --user`, then turns on lingering so the stack starts at boot
#      with no login session;
#   4. if the host has no user manager at all, falls back to ./deploy/stack-user.sh
#      (nohup + pid files) and tells you so instead of pretending it worked;
#   5. prints where the generated CA is and how to trust it in your browser.
#
# Ports below 1024 are not used and cannot be: binding them needs root or
# CAP_NET_BIND_SERVICE, which this install deliberately avoids.
set -uo pipefail

usage() { sed -n '2,26p' "$0" | sed 's/^# \{0,1\}//'; }

HOME_DIR="${HOME:?HOME is not set}"
# $USER is a login-shell convenience, not an exported variable: cron, systemd units
# and `env -i` shells leave it unset, which would abort a `set -u` script.
WP_USER="${USER:-$(id -un)}"
repo="$(cd "$(dirname "$0")/.." && pwd)"

COLLECTOR_PORT="${WP_COLLECTOR_PORT:-8090}"
PROXY_PORT="${WP_PROXY_PORT:-8443}"
# Plain-HTTP LAN listener port (deploy/reverse-proxy/Caddyfile's {$WP_HTTP_PORT:8544}
# site). Browsers dial http://<lan-ip>:8544 to reach the collector's /api/* and /ws/*
# without importing the local CA; the HTTPS site on $PROXY_PORT stays intact for host
# agents. Same precedence as PROXY_PORT: env, then a recorded stack.env value, then 8544.
HTTP_PORT="${WP_HTTP_PORT:-8544}"
PREFIX="$HOME_DIR/.local/share/workstation-pulse"
CONF="$HOME_DIR/.config/workstation-pulse"
STATE="$HOME_DIR/.local/state/workstation-pulse"
UNITDIR="$HOME_DIR/.config/systemd/user"
# shellcheck source=lib/lan-ip.sh
. "$repo/deploy/lib/lan-ip.sh"
# shellcheck source=lib/venv.sh
. "$repo/deploy/lib/venv.sh"
# shellcheck source=lib/caddy-compat.sh
. "$repo/deploy/lib/caddy-compat.sh"
WP_VENV_LOG_PREFIX="[install-user]"
LAN_IP="${WP_LAN_IP:-}"
CADDY_BIN="${WP_CADDY_BIN:-}"
USE_VENV=1
# VENV_DIR and COLLECTOR_PY are resolved here, before anything is created: an
# --agent-only run never reaches the dependency step but still writes stack.env,
# and a set-but-empty `WP_PYTHON=` is the same set-but-empty trap that breaks
# `{$VAR:default}` parsing in the Caddyfile.
VENV_DIR="${WP_VENV:-$PREFIX/venv}"
COLLECTOR_PY=""

# A re-run must keep what the previous run recorded in stack.env. Each value is
# only inherited when it is still at its built-in default, so an explicit flag
# (parsed below, so it overrides this) or an exported environment value wins.
# Without this, a bare `./deploy/install-user.sh` after an install that used
# --proxy-port 8571 --collector-port 8572 rewrote stack.env back to 8443/8090
# while the generated Caddyfile and the running proxy stayed on 8571 — the same
# silent config-discarding class of bug as copying a developer's SQLite DB over a
# live one, and stack.env is what stack-user.sh and the units read.
# Reproduced before the fix: RUN A (explicit ports) then bare RUN B -> stack.env
# said 8443/8090, Caddyfile on disk still served 8571, and WP_CADDY_BIN was
# dropped entirely because caddy could not be found without it.
STACK_ENV="$CONF/stack.env"
if [[ -f "$STACK_ENV" ]]; then
  recorded() { sed -n "s/^$1=//p" "$STACK_ENV" | head -1; }
  inherit() { # $1 key, $2 current, $3 built-in default
    local rec; rec="$(recorded "$1")"
    [[ -n "$rec" && "$2" == "$3" ]] && printf '%s' "$rec" || printf '%s' "$2"
  }
  COLLECTOR_PORT="$(inherit WP_COLLECTOR_PORT "$COLLECTOR_PORT" 8090)"
  PROXY_PORT="$(inherit WP_PROXY_PORT "$PROXY_PORT" 8443)"
  HTTP_PORT="$(inherit WP_HTTP_PORT "$HTTP_PORT" 8544)"
  STATE="$(inherit WP_STATE "$STATE" "$HOME_DIR/.local/state/workstation-pulse")"
  PREFIX="$(inherit WP_PREFIX "$PREFIX" "$HOME_DIR/.local/share/workstation-pulse")"
  [[ -z "${WP_CADDY_BIN:-}" ]] && CADDY_BIN="$(recorded WP_CADDY_BIN)"
  # A venv the previous run built is the interpreter this run must use, as long as
  # it is still there. Re-resolving instead would silently move a live collector
  # onto a different environment (and a different set of package versions). An
  # explicit WP_PYTHON in the environment still wins, like any other flag.
  if [[ -z "${WP_PYTHON:-}" ]]; then
    rec_py="$(recorded WP_PYTHON)"
    [[ -n "$rec_py" && -x "$rec_py" ]] && COLLECTOR_PY="$rec_py"
  fi
fi
FLAVOUR=caddy
NO_PROXY=0
AGENT_ONLY=0
WITH_AGENT=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --no-proxy)      NO_PROXY=1; shift ;;
    --caddy)         CADDY_BIN="$2"; shift 2 ;;
    --proxy-port)    PROXY_PORT="$2"; shift 2 ;;
    --collector-port) COLLECTOR_PORT="$2"; shift 2 ;;
    --http-port)     HTTP_PORT="$2"; shift 2 ;;
    --prefix)        PREFIX="$2"; shift 2 ;;
    --agent-only)    AGENT_ONLY=1; shift ;;
    --with-agent)    WITH_AGENT="$2"; shift 2 ;;
    --lan-ip)        LAN_IP="$2"; shift 2 ;;
    --no-venv)       USE_VENV=0; shift ;;
    -h|--help)       usage; exit 0 ;;
    *) echo "[install-user] unknown option: $1" >&2; usage; exit 2 ;;
  esac
done

if [[ $EUID -eq 0 ]]; then
  echo "[install-user] refusing to run as root — this is the unprivileged installer." >&2
  echo "[install-user] for a system install use: sudo ./deploy/install.sh" >&2
  exit 1
fi
[[ "$PROXY_PORT" -lt 1024 ]] && { echo "[install-user] proxy port must be >= 1024 (rootless)" >&2; exit 2; }
[[ "$HTTP_PORT" -lt 1024 ]] && { echo "[install-user] http port must be >= 1024 (rootless)" >&2; exit 2; }
[[ "$COLLECTOR_PORT" -lt 1024 ]] && { echo "[install-user] collector port must be >= 1024" >&2; exit 2; }
# PREFIX can have been replaced by an inherited stack.env value or a --prefix
# flag, both of which happen after the defaults above. Recompute here so the venv
# always lives inside the prefix this run actually installs into.
[[ "$VENV_DIR" == "$HOME_DIR/.local/share/workstation-pulse/venv" ]] && VENV_DIR="$PREFIX/venv"
[[ -n "$COLLECTOR_PY" ]] || COLLECTOR_PY="$(wp_resolve_python "$PREFIX")"

log() { echo "[install-user] $*"; }
need() { command -v "$1" >/dev/null 2>&1 || { log "missing required command: $1" >&2; exit 1; }; }
need python3

# A listener already on the port usually means `./run.sh` (dev) or the system
# install is running. Say so instead of letting the service fail on start.
port_busy() { # $1 port
  python3 - "$1" <<'PY'
import socket, sys
s = socket.socket(); s.settimeout(0.4)
rc = s.connect_ex(("127.0.0.1", int(sys.argv[1]))); s.close()
sys.exit(0 if rc == 0 else 1)
PY
}
check_port() { # $1 port, $2 label, $3 pidfile-name (skipped when our own stack holds it)
  port_busy "$1" || return 0
  [[ -n "${3:-}" ]] && pid_of "$3" >/dev/null 2>&1 && return 0
  log "port $1 ($2) is already in use." >&2
  log "  if that is the dev collector (./run.sh), stop it first, or pick other ports:" >&2
  log "    ./deploy/install-user.sh --collector-port 8190 --proxy-port 8543" >&2
  exit 1
}
pid_of() { # $1 name -> prints pid if our nohup process is alive
  local f="$STATE/$1.pid" p
  [[ -f "$f" ]] || return 1
  p="$(cat "$f" 2>/dev/null || true)"
  [[ -n "$p" ]] || return 1
  kill -0 "$p" 2>/dev/null && { echo "$p"; return 0; }
  return 1
}

# ------------------------------------------------------------------ 1. runtime
have_user_systemd=0
if command -v systemctl >/dev/null 2>&1 && [[ -d "/run/user/$(id -u)" ]] \
   && systemctl --user show-environment >/dev/null 2>&1; then
  have_user_systemd=1
fi
log "repo=$repo collector=127.0.0.1:$COLLECTOR_PORT proxy=:$PROXY_PORT http=:$HTTP_PORT"
if [[ $AGENT_ONLY -eq 0 ]]; then
  check_port "$COLLECTOR_PORT" "collector" collector
  [[ $NO_PROXY -eq 0 ]] && check_port "$PROXY_PORT" "proxy" proxy
  [[ $NO_PROXY -eq 0 ]] && check_port "$HTTP_PORT" "http" proxy
fi
if [[ $have_user_systemd -eq 1 ]]; then
  log "systemd user manager: found  -> user units + loginctl enable-linger"
else
  log "systemd user manager: absent -> fallback runtime ./deploy/stack-user.sh (nohup)"
  log "  (this happens in containers and minimal images; the stack still runs rootless)"
fi

# ------------------------------------------------------------------ 2. files
if [[ $AGENT_ONLY -eq 0 ]]; then
  log "collector -> $PREFIX"
  install -d -m 0700 "$PREFIX" "$CONF" "$STATE"
  for item in run.sh README.md AGENTS.md; do
    [[ -e "$repo/$item" ]] && cp -a "$repo/$item" "$PREFIX/"
  done
  # run.sh sources deploy/lib/*.sh (venv + caddy gate). Copying run.sh without the
  # library leaves the installed copy unable to resolve its own interpreter —
  # silently, because run.sh is not `set -e` and a missing `source` only warns.
  [[ -d "$repo/deploy/lib" ]] && { install -d -m 0755 "$PREFIX/deploy"; cp -a "$repo/deploy/lib" "$PREFIX/deploy/"; }
  # backend is copied without its runtime state. backend/data holds a SQLite DB
  # (node tokens, BMC passwords) and backend/certs a TLS key: a plain `cp -a` of
  # a checkout that has ever been run locally ships *that* DB into the install
  # tree, overwriting what is already there and leaving two databases that
  # resolve differently depending on which directory the collector starts from —
  # the two-collectors/one-DB drift test_deploy_consistency exists for.
  install -d -m 0700 "$PREFIX/backend"
  ( cd "$repo/backend" && tar cf - --exclude=./data --exclude=./certs \
      --exclude=__pycache__ . ) | tar xf - -C "$PREFIX/backend"
  # The collector serves the built SPA from WP_FRONTEND_DIST; without this you get
  # a working API on a 404 dashboard.
  if [[ -d "$repo/frontend/dist" ]]; then
    rm -rf "$PREFIX/frontend/dist"
    install -d -m 0755 "$PREFIX/frontend"
    cp -a "$repo/frontend/dist" "$PREFIX/frontend/dist"
  else
    log "frontend/dist is not built — the dashboard would 404." >&2
    log "build it first:  ./run.sh build   (then re-run this script)" >&2
    exit 1
  fi
  [[ -d "$repo/apps/workstation-pulse/dist" ]] && cp -a "$repo/apps/workstation-pulse/dist" "$PREFIX/apps-dist"

  # Python environment for the collector.
  #
  # Ubuntu 24.04 / Debian 12 mark the system interpreter EXTERNALLY-MANAGED (PEP
  # 668), and the block above then fails on the user's host: `pip install --user`
  # is refused as well as a plain install, so the old "install into user site"
  # path only ever worked on hosts that did not gate it. Measured here with a
  # stdlib tree carrying the marker:
  #   PYTHONHOME=/tmp/extpy python3 -m pip install --user psutil
  #     -> error: externally-managed-environment (exit 1)
  #   ... then the same install inside `python3 -m venv` -> exit 0, because pip
  #   exempts a running venv from the check. So the venv is the fix;
  #   --break-system-packages is deliberately not used (it lets pip overwrite
  #   files the distro package manager owns).
  VENV_DIR="${WP_VENV:-$PREFIX/venv}"
  # Created here as well as inside wp_venv_create: the collector unit names this
  # directory, and test_deploy_consistency checks that every path a unit names is
  # one the installer itself creates.
  [[ $USE_VENV -eq 1 ]] && install -d -m 0755 "$VENV_DIR"
  if [[ $USE_VENV -eq 1 ]]; then
    log "python dependencies (isolated venv: $VENV_DIR)"
    wp_venv_create "$VENV_DIR" "$repo/backend/requirements.txt" \
      || { log "the collector has no usable python environment." >&2; exit 1; }
    COLLECTOR_PY="$(wp_venv_python "$VENV_DIR")"
  else
    # --no-venv means "use what this host already has", so it must not silently
    # pick up a venv an earlier run built. Resolve to an absolute path: stack.env,
    # stack-user.sh and the unit rewrite all exec it without a shell PATH lookup.
    PYNOVENV="${WP_PYTHON:-${WP_PYTHON_BASE:-python3}}"
    if [[ "$PYNOVENV" != */* ]] && command -v "$PYNOVENV" >/dev/null 2>&1; then
      PYNOVENV="$(command -v "$PYNOVENV")"
    fi
    log "python dependencies (--no-venv: $PYNOVENV)"
    if ! wp_deps_importable "$PYNOVENV"; then
      if wp_python_is_externally_managed "$PYNOVENV"; then
        log "$PYNOVENV is externally managed (PEP 668) and is missing the collector deps." >&2
        log "  re-run without --no-venv, or point at an environment that has them:" >&2
        log "    WP_PYTHON=/path/to/python ./deploy/install-user.sh" >&2
        exit 1
      fi
      log "$PYNOVENV -m pip install --user -r $repo/backend/requirements.txt"
      "$PYNOVENV" -m pip install --quiet --disable-pip-version-check --user \
        -r "$repo/backend/requirements.txt" \
        || "$PYNOVENV" -m pip install --quiet --disable-pip-version-check \
            -r "$repo/backend/requirements.txt" \
        || log "pip install failed; continuing in case the packages are already importable"
    fi
    wp_deps_importable "$PYNOVENV" \
      || { log "some python deps are not importable under $PYNOVENV; the collector cannot start" >&2; exit 1; }
    COLLECTOR_PY="$PYNOVENV"
  fi
  log "collector interpreter: $COLLECTOR_PY"
  wp_optional_deps_report "$COLLECTOR_PY"
  # host-agent.py is deliberately NOT installed into the venv: it is stdlib-only,
  # so a monitored machine needs no venv, no pip and no package access.

  install -d -m 0700 "$CONF"
  [[ -f "$CONF/env" ]] || cat > "$CONF/env" <<'ENV'
# Optional collector secrets for the rootless install (mode 0600).
# WP_NODE_TOKEN here is NOT used by the collector; each agent carries its own.
# Set WP_REQUIRE_NODE_TOKEN=0 only to deliberately accept tokenless agents.
ENV
  chmod 600 "$CONF/env"
fi

# ------------------------------------------------------------------ 3. agent
if [[ $AGENT_ONLY -eq 1 || -n "$WITH_AGENT" ]]; then
  install -d -m 0700 "$PREFIX/agent"
  cp -a "$repo/backend/agent/host-agent.py" "$PREFIX/agent/"
fi

# ----------------------------------------------------- 4. Caddyfile (per-user)
# Precedence: an explicit --lan-ip (or WP_LAN_IP in the environment), else the
# address a previous run of this installer recorded, else fresh detection. The
# middle step matters: WP_LAN_IP is baked into the certificate's IP SAN and into
# the origin the browser dials, so a plain re-run that re-detected on a
# multi-homed box could silently mint a certificate for a different address and
# break every client that trusted the first one.
lan=""
if [[ -z "$LAN_IP" && -f "$CONF/stack.env" ]]; then
  lan="$(sed -n 's/^WP_LAN_IP=//p' "$CONF/stack.env" | head -1)"
  [[ -n "$lan" ]] && log "keeping the recorded LAN address: $lan (override with --lan-ip)"
fi
[[ -z "$lan" ]] && lan="$(wp_lan_ip || true)"
[[ -n "$LAN_IP" ]] && lan="$LAN_IP"
if [[ -n "$lan" ]]; then
  log "LAN origin address: $lan  (other here: $(wp_all_ips | tr '\n' ' '))"
else
  log "no LAN address detected; https will only serve loopback/hostname names."
  log "  pass --lan-ip <address> to publish https://<ip>:$PROXY_PORT"
fi

generate_caddyfile() {
  local src="$repo/deploy/reverse-proxy/Caddyfile" dst="$CONF/Caddyfile"
  [[ -f "$src" ]] || { log "missing $src" >&2; return 1; }
  cp "$src" "$dst.build"
  # Localise the listen port, the upstream port and the log path. The upstream
  # rewrite is not cosmetic: leaving 8090 there while the collector listens on a
  # custom --collector-port makes the proxy front *another* collector (a dev run,
  # or the root-owned system install) with a different SQLite DB, so agent pushes
  # are rejected with "invalid node token" against perfectly good tokens.
  [[ "$PROXY_PORT" != "8443" ]] && sed -i "s/:8443/:$PROXY_PORT/g" "$dst.build"
  [[ "$COLLECTOR_PORT" != "8090" ]] && sed -i "s#reverse_proxy 127.0.0.1:8090#reverse_proxy 127.0.0.1:$COLLECTOR_PORT#g" "$dst.build"
  sed -i "s#{\$WP_ACCESS_LOG:/var/log/caddy/workstation-pulse.access.log}#$STATE/caddy/access.log#" "$dst.build"
  # The plain-HTTP LAN site's port is an env placeholder ({$WP_HTTP_PORT:8544}) whose
  # default must match this install's --http-port, so the validated config is exactly
  # what runs. Rewriting the placeholder's *default* (not the literal port) keeps the
  # shipped Caddyfile sed-safe for the :8443 rewrite above: the HTTP block carries no
  # :8443 token, and a literal :8544 would otherwise be a sed hazard.
  [[ "$HTTP_PORT" != "8544" ]] && sed -i "s#{\$WP_HTTP_PORT:8544}#{\$WP_HTTP_PORT:$HTTP_PORT}#g" "$dst.build"
  # Server names: keep the shipped list but add this host's names so SNI matches.
  local hn; hn="$(hostname)"
  if ! grep -q "$hn:$PROXY_PORT" "$dst.build"; then
    sed -i "s/^\(localhost:$PROXY_PORT, 127.0.0.1:$PROXY_PORT\)/\1, $hn:$PROXY_PORT/" "$dst.build"
  fi
  chmod 600 "$dst.build"
  # Replace the real file only when the content differs, and via mv rather than
  # in-place sed. That keeps the file's mtime meaning "when this content was last
  # written", which is what the staleness check below compares against the proxy
  # process's start time: an unchanged re-run leaves the mtime (and a healthy
  # running proxy) alone, while a config that was edited — by a re-run with new
  # flags, or by hand — is newer than the process and gets applied.
  if [[ -f "$dst" ]] && cmp -s "$dst.build" "$dst"; then
    rm -f "$dst.build"
  else
    mv "$dst.build" "$dst"
  fi
  echo "$dst"
}

# Is a running proxy older than the config file it is supposed to serve?
# /proc/<pid>'s mtime *is* the process start time, and the pid comes from
# MainPID (systemd unit) or $STATE/proxy.pid (nohup fallback), so one check
# covers both runtimes with no bookkeeping file that could itself go stale.
# Returns 1 when no proxy is running (nothing to restart) — do not gate this on a
# `status | grep -q` pipeline: grep -q exits at the first match, the writer then
# dies of SIGPIPE, and under `set -o pipefail` the pipeline status is 141, i.e.
# the condition reads false and the stale proxy is never restarted.
proxy_config_is_stale() {
  local pid=""
  if [[ $have_user_systemd -eq 1 ]]; then
    pid="$(systemctl --user show -p MainPID --value workstation-pulse-proxy 2>/dev/null)"
  else
    [[ -f "$STATE/proxy.pid" ]] && pid="$(cat "$STATE/proxy.pid" 2>/dev/null)"
  fi
  [[ -n "$pid" && "$pid" != "0" ]] || return 1
  kill -0 "$pid" 2>/dev/null || return 1
  python3 - "$CONF/Caddyfile" "$pid" <<'PY'
import os, sys
cf, pid = sys.argv[1], sys.argv[2]
try:
    started = os.stat("/proc/%s" % pid).st_mtime
except OSError:
    sys.exit(1)
sys.exit(0 if os.path.getmtime(cf) > started + 1 else 1)
PY
}

find_caddy() {
  local c
  for c in "$CADDY_BIN" "$HOME_DIR/.local/bin/caddy" /usr/local/bin/caddy /usr/bin/caddy; do
    [[ -n "$c" && -x "$c" ]] && { echo "$c"; return 0; }
  done
  c="$(command -v caddy 2>/dev/null || true)"
  [[ -n "$c" ]] && { echo "$c"; return 0; }
  return 1
}

# ------------------------------------------- 4b. stack.env (single source of truth)
# install-user.sh, the user units and stack-user.sh all read the same ports/paths
# and the same resolved caddy binary, so a non-default --collector-port or a
# --caddy path cannot be lost between them.
install -d -m 0700 "$CONF"
if [[ $AGENT_ONLY -eq 1 && -f "$CONF/stack.env" ]]; then
  # Keep the collector's recorded ports/paths; only refresh the node id.
  set -a; . "$CONF/stack.env"; set +a
  grep -v '^WP_NODE_ID=' "$CONF/stack.env" > "$CONF/stack.env.tmp" || true
  printf 'WP_NODE_ID=%s\n' "${WITH_AGENT:-$(hostname)}" >> "$CONF/stack.env.tmp"
  mv "$CONF/stack.env.tmp" "$CONF/stack.env"; chmod 600 "$CONF/stack.env"
  log "kept existing $CONF/stack.env (agent-only run does not rewrite ports)"
else
cat > "$CONF/stack.env" <<STACK
# Written by deploy/install-user.sh — do not hand-edit; re-run the installer.
WP_COLLECTOR_PORT=$COLLECTOR_PORT
WP_PROXY_PORT=$PROXY_PORT
WP_HTTP_PORT=$HTTP_PORT
WP_PREFIX=$PREFIX
WP_STATE=$STATE
WP_CONF=$CONF
WP_REPO=$repo
WP_NODE_ID=${WITH_AGENT:-$(hostname)}
WP_PYTHON=$COLLECTOR_PY
STACK
[[ -n "$lan" ]] && printf 'WP_LAN_IP=%s\n' "$lan" >> "$CONF/stack.env"
chmod 600 "$CONF/stack.env"
  log "wrote $CONF/stack.env"
fi

PROXY_READY=0
if [[ $NO_PROXY -eq 0 && $AGENT_ONLY -eq 0 ]]; then
  if CB="$(find_caddy)"; then
    log "caddy: $CB ($("$CB" version 2>/dev/null | head -1))"
    # A re-run is how the proxy config is updated (a new WP_LAN_IP, a log or
    # routing fix). Caddy cannot reload here: the shipped Caddyfile turns the
    # admin endpoint off so a second Caddy cannot fight the first over :2019, so
    # the only way a changed file reaches the running process is a restart — and
    # `start` on an active unit is a no-op that would leave the old config live.
    # So the decision is "is the running process older than the file": comparing
    # the file against itself can never see the drift, because by the time we
    # look the file on disk is already the new one.
    cf="$(generate_caddyfile)" || exit 1
    # `lan` is exported only when non-empty: `WP_LAN_IP=` (set but empty) makes
    # Caddy fail to parse `default_sni {$WP_LAN_IP:127.0.0.1}` outright.
    [[ -n "$lan" ]] && export WP_LAN_IP="$lan"
    XDG_DATA_HOME="$PREFIX" XDG_CONFIG_HOME="$CONF" XDG_STATE_HOME="$STATE" \
      "$CB" validate --config "$cf" --adapter caddyfile >/dev/null \
      || { log "Caddyfile failed validation" >&2;
           log "  Caddy: $CB ($("$CB" version 2>/dev/null | head -1))" >&2;
           log "  a distro-package caddy is often older than the config expects;" >&2
           log "  see deploy/lib/caddy-compat.sh for the supported range." >&2
           exit 1; }
    # Validate proves the file parses; the gate proves the *running* loggers scrub
    # credentials. Both are needed: a release that silently ignores a filter block
    # would pass validate and leak node tokens into the journal.
    XDG_DATA_HOME="$PREFIX" XDG_CONFIG_HOME="$CONF" XDG_STATE_HOME="$STATE" \
      wp_caddy_gate "$CB" "$cf" || { log "refusing to start a proxy that does not scrub credentials" >&2; exit 1; }
    PROXY_READY=1
  else
    log "no caddy binary found. Rootless options:" >&2
    log "  a) drop a pinned static Caddy in ~/.local/bin/caddy, then re-run:" >&2
    log "       mkdir -p ~/.local/bin && cd ~/.local/bin" >&2
    log "       # grab caddy_<version>_linux_amd64.tar.gz from a GitHub release," >&2
    log "       # verify the published checksum, then extract the 'caddy' binary" >&2
    log "  b) skip the proxy entirely: WP_TLS=1 ./run.sh   (https/wss on the collector)" >&2
    log "  c) pass an existing binary: ./deploy/install-user.sh --caddy /path/to/caddy" >&2
    log "continuing with the collector only."
  fi
fi

# Record the resolved binary so stack-user.sh and any later invocation pick the
# same one (the probe above is the only place that knows it).
if [[ $PROXY_READY -eq 1 ]]; then
  printf 'WP_CADDY_BIN=%s\n' "$CB" >> "$CONF/stack.env"
  export WP_CADDY_BIN="$CB"
fi

# ------------------------------------------------------------ 5. user units
if [[ $have_user_systemd -eq 1 ]]; then
  install -d -m 0700 "$UNITDIR"
  for unit in workstation-pulse.service workstation-pulse-proxy.service workstation-pulse-agent@.service; do
    src="$repo/deploy/user/$unit"
    [[ -f "$src" ]] || { log "missing $src" >&2; continue; }
    sed "s#%h#$HOME_DIR#g; s#:8443#:$PROXY_PORT#g; s#--port 8090#--port $COLLECTOR_PORT#g; s#^Environment=WP_PORT=8090#Environment=WP_PORT=$COLLECTOR_PORT#" \
      "$src" > "$UNITDIR/$unit"
    # Point the agent unit at this install's real Caddy/collector origin.
    [[ "$unit" == workstation-pulse-agent@* ]] && \
      sed -i "s#^Environment=WP_SERVER=.*#Environment=WP_SERVER=https://$(hostname):$PROXY_PORT#" "$UNITDIR/$unit"
  done
  # Drop the hardcoded share path in favour of this install's PREFIX.
  sed -i "s#$HOME_DIR/.local/share/workstation-pulse#$PREFIX#g" "$UNITDIR"/*.service
  # Point the collector unit at the interpreter this install actually built and
  # verified, rather than at a guessed path. Without this, --no-venv leaves an
  # ExecStart naming $PREFIX/venv/bin/python that does not exist, and systemd
  # fails the unit at start ("Failed at step EXEC"), which Restart=always turns
  # into a flap loop while the nohup fallback keeps working — the same split
  # runtime behaviour as the old wrong WorkingDirectory.
  if [[ -f "$UNITDIR/workstation-pulse.service" ]]; then
    sed -i "s#^\(ExecStart=\)$PREFIX/venv/bin/python #ExecStart=$COLLECTOR_PY #" \
      "$UNITDIR/workstation-pulse.service"
    unit_py="$(sed -n 's/^ExecStart=\([^ ]*\) .*/\1/p' "$UNITDIR/workstation-pulse.service" | head -1)"
    [[ -x "$unit_py" ]] || { log "the collector unit's interpreter '$unit_py' is not executable." >&2; exit 1; }
  fi
  # Uncomment the proxy unit's WP_LAN_IP with *this* install's address, so the
  # running Caddy resolves {$WP_LAN_IP:...} exactly as the validated Caddyfile did.
  proxy_unit="$UNITDIR/workstation-pulse-proxy.service"
  if [[ -f "$proxy_unit" ]]; then
    # Run the *same binary* that validate and the scrubbing gate just approved.
    # `/usr/bin/env caddy` resolves through the unit's PATH, which can name a
    # different Caddy than $CB (e.g. ~/.local/bin/caddy while --caddy pointed at
    # another release): the config would be audited against one version and run
    # under another, and the version-specific behaviour the gate checked is then
    # unverified.
    if [[ $PROXY_READY -eq 1 ]]; then
      sed -i "s#^ExecStart=/usr/bin/env caddy #ExecStart=$CB #" "$proxy_unit"
      unit_caddy="$(sed -n 's/^ExecStart=\([^ ]*\) .*/\1/p' "$proxy_unit" | head -1)"
      [[ "$unit_caddy" == "$CB" ]] \
        || { log "the proxy unit would run '$unit_caddy', not the gated '$CB'." >&2; exit 1; }
    fi
    # `#` is the alternative delimiter here on purpose. With s#…#…# the pattern
    # `^\(#\)\?` ends the s command at the third `#`, and sed dies with
    #   sed: -e expression #1, char 36: unknown option to `s'
    # — reproduced. This installer runs without `set -e`, so that used to leave the
    # unit untouched: the proxy came up with whatever WP_LAN_IP the *previous* run
    # recorded (or the commented example), while the freshly generated Caddyfile and
    # the certificate had the new address. Symptom: https to the LAN IP fails with a
    # name mismatch and nothing says why.
    if [[ -n "$lan" ]]; then
      # Escape what sed treats specially in the *replacement*: `\`, `&` (the matched
      # text) and the `|` delimiter. The pattern carries no operator value, so the
      # value can only break the expression from the right-hand side.
      lan_repl="${lan//\\/\\\\}"; lan_repl="${lan_repl//&/\\&}"; lan_repl="${lan_repl//|/\\|}"
      if grep -q '^#\{0,1\}Environment=WP_LAN_IP=' "$proxy_unit"; then
        sed -i "s|^#\{0,1\}Environment=WP_LAN_IP=.*|Environment=WP_LAN_IP=$lan_repl|" "$proxy_unit"
      else
        # The line is gone (an older install deleted it): put it back inside
        # [Service], not at end of file, where it would land in another section.
        sed -i "/^\[Service\]/a Environment=WP_LAN_IP=$lan" "$proxy_unit"
      fi
      env_lan="$(sed -n 's/^Environment=WP_LAN_IP=//p' "$proxy_unit" | head -1)"
      [[ "$env_lan" == "$lan" ]] \
        || { log "the proxy unit would run with WP_LAN_IP='$env_lan', not '$lan'." >&2; exit 1; }
    else
      # No address for this install: remove both the commented example and any
      # value an earlier run left, so `{$WP_LAN_IP:127.0.0.1}` uses its default.
      sed -i "/^#\{0,1\}Environment=WP_LAN_IP=/d" "$proxy_unit"
    fi
  fi
  systemctl --user daemon-reload
fi

# --------------------------------------------------------- 6. start + linger
enable_linger() {
  command -v loginctl >/dev/null 2>&1 || { log "loginctl not found — cannot enable lingering" >&2; return 1; }
  if loginctl enable-linger "$WP_USER" 2>/dev/null; then
    log "lingering enabled: the stack starts at boot with no login session"
    loginctl show-user "$WP_USER" -p Linger 2>/dev/null | sed 's/^/[install-user]   /'
  else
    log "could not enable lingering (needs a real systemd host)." >&2
    log "  run it yourself: loginctl enable-linger $WP_USER" >&2
    return 1
  fi
}

# Copy the freshly minted root cert to the stable path the agent units reference
# (WP_CA_BUNDLE). root.crt is public — the private key never leaves the Caddy state
# dir under $HOME — so this copy is safe to ship to sub-nodes over scp.
export_ca() {
  local src; src="$(ca_path)"
  [[ -f "$src" ]] || return 1
  install -d -m 0755 "$PREFIX/ca"
  cp "$src" "$PREFIX/ca/workstation-pulse-ca.crt"
  chmod 644 "$PREFIX/ca/workstation-pulse-ca.crt"
  log "CA exported for agents: $PREFIX/ca/workstation-pulse-ca.crt"
}

ca_path() {
  local f
  f="$(find "$PREFIX/caddy/pki/authorities/local" -name root.crt 2>/dev/null | head -1 || true)"
  [[ -z "$f" ]] && f="$PREFIX/caddy/pki/authorities/local/root.crt"
  echo "$f"
}

if [[ $AGENT_ONLY -eq 1 ]]; then
  if [[ $have_user_systemd -eq 1 ]]; then
    node="${WITH_AGENT:-$(hostname)}"
    systemctl --user enable --now "workstation-pulse-agent@$node"
    enable_linger || true
    log "agent unit enabled for node '$node'."
    log "add its token (secret stays out of the unit file):"
    echo "          install -d -m 700 $CONF"
    echo "          printf 'WP_NODE_TOKEN=<token from the dashboard>\\n' > $CONF/agent.env"
    echo "          chmod 600 $CONF/agent.env && systemctl --user restart workstation-pulse-agent@$node"
  else
    log "no user manager: use the fallback runtime"
    log "  WP_SERVER=https://<collector-host>:$PROXY_PORT ./deploy/stack-user.sh start agent"
  fi
  exit 0
fi

if [[ $have_user_systemd -eq 1 ]]; then
  systemctl --user enable workstation-pulse >/dev/null 2>&1 || true
  [[ $PROXY_READY -eq 1 ]] && systemctl --user enable workstation-pulse-proxy >/dev/null 2>&1 || true
  systemctl --user start workstation-pulse
  sleep 3
  if [[ $PROXY_READY -eq 1 ]]; then
    if proxy_config_is_stale; then
      systemctl --user restart workstation-pulse-proxy
      log "the running proxy predates the current Caddyfile: restarted it to apply the config (live WebSocket tabs will reconnect)"
    else
      systemctl --user start workstation-pulse-proxy
    fi
  fi
  sleep 3
  enable_linger || true
else
  "$repo/deploy/stack-user.sh" start collector || exit 1
  if [[ $PROXY_READY -eq 1 ]]; then
    if proxy_config_is_stale; then
      "$repo/deploy/stack-user.sh" restart proxy \
        || { log "proxy restart failed; re-run: ./deploy/stack-user.sh restart proxy" >&2; exit 1; }
      log "the running proxy predates the current Caddyfile: restarted it to apply the config (live WebSocket tabs will reconnect)"
    else
      "$repo/deploy/stack-user.sh" start proxy || exit 1
    fi
  fi
fi

# --------------------------------------------------------------- 7. verify
base="https://localhost:$PROXY_PORT"
[[ $PROXY_READY -eq 0 ]] && base="http://127.0.0.1:$COLLECTOR_PORT"
# A first install with an empty Caddy state dir has to mint its local CA and a
# certificate per site name before the handshake succeeds; that takes longer than
# a fixed sleep on a cold disk, and declaring the stack dead at that point sends
# the operator off to debug a stack that is fine a second later. Wait, then report.
code="000"
for _ in $(seq 1 30); do
  code="$(curl -sk -o /dev/null -m 10 -w '%{http_code}' "$base/api/health")"
  [[ "$code" == "200" ]] && break
  sleep 1
done
echo
log "$base/api/health -> HTTP $code"
if [[ "$code" != "200" ]]; then
  log "the stack is not answering through $base yet." >&2
  log "  status: ./deploy/stack-user.sh status" >&2
  log "  logs:   ./deploy/stack-user.sh logs collector   (or: journalctl --user -u workstation-pulse -n 100)" >&2
fi

export_ca || log "could not locate the Caddy root CA yet — start the proxy, then re-run install-user.sh"
CA="$PREFIX/ca/workstation-pulse-ca.crt"
[[ -f "$CA" ]] || CA="$(ca_path)"
hn="$(hostname)"
cat <<END

============================================================
 Workstation Pulse is installed for user: $WP_USER  (no root used)
============================================================

  Dashboard  $base/
  Agent Canvas App origin:  $base
  Streams    ${base/http/ws}/ws/telemetry  (1.5 s tick, 30 min history)
  Collector  127.0.0.1:$COLLECTOR_PORT  (loopback only; never exposed)
  Nodes      default node (this host); add others in the UI

  Files      collector : $PREFIX
             config    : $CONF
             logs/pids : $STATE
             SQLite DB : $PREFIX/workstation-pulse.db   (BMC passwords, tokens)

  Lifecycle$( [[ $have_user_systemd -eq 1 ]] && echo " (systemd --user, unattended via lingering)" )
$( [[ $have_user_systemd -eq 1 ]] && cat <<'END2'
             systemctl --user status workstation-pulse workstation-pulse-proxy
             systemctl --user restart workstation-pulse
             journalctl --user -u workstation-pulse -f
             (units live in ~/.config/systemd/user; WantedBy=default.target,
              linger keeps them running at boot with no login session)
END2
)
$( [[ $have_user_systemd -eq 0 ]] && cat <<'END3'
             ./deploy/stack-user.sh start|stop|restart|status|logs
             (no user manager here, so this is a nohup fallback: it does NOT
              survive a reboot — add it to your session autostart, or install
              systemd user units on a host that has a user manager)
END3
)

  TLS trust  $( [[ $PROXY_READY -eq 1 ]] && echo "Caddy minted its own local CA under your home:" )
$( [[ $PROXY_READY -eq 1 ]] && cat <<END4
             $CA

             Chrome/Chromium (NSS store, per-user, no root):
               certutil -d sql:\$HOME/.pki/nssdb -A -t "C,," -n "Workstation Pulse CA" \\
                        -i "$CA"
               # no certutil? dnf install nss-tools | apt install libnss3-tools
               # then restart the browser and check Settings > Certificates.
             Firefox:  about:preferences > Certificates > Import > trust this CA
                      for websites.
             macOS:    sudo security add-trusted-cert -d -r trustRoot \\
                        -k /Library/Keychains/System.keychain "$CA"
                      (or double-click and trust it in Keychain Access, per user)
             curl:     curl --cacert "$CA" $base/api/health
             host agents:  WP_CA_BUNDLE="$CA"   (copy the file to the agent host)

             'caddy trust' cannot be used here: it needs Caddy's admin API, which
             this config disables, and it writes system trust stores. Importing the
             root.crt above is the supported rootless path.
END4
)
  Sub-node agents
             ./deploy/install-user.sh --agent-only          # on the sub-node, as its user
             WP_SERVER=https://$hn:$PROXY_PORT  +  WP_NODE_TOKEN from the UI
             Incus/system-journal collectors need group membership (incus,
             systemd-journal); otherwise those cards report 'unavailable'.

END
