#!/usr/bin/env bash
# One-command production install for Workstation Pulse:
#   * collector -> systemd unit bound to 127.0.0.1:8090 only
#   * Caddy     -> systemd unit serving https:// + wss:// on :8443 (local CA)
#
# Usage (run from the repo root):
#   sudo ./deploy/install.sh                     # Caddy + both services
#   sudo ./deploy/install.sh --nginx             # nginx instead of Caddy
#   sudo ./deploy/install.sh --proxy-port 9443
#   sudo ./deploy/install.sh --agent-only        # telemetry agent on this host
#   sudo ./deploy/install.sh --no-venv           # use the system interpreter
#
# The collector's python dependencies go into an isolated venv under the install
# prefix (deploy/lib/venv.sh): Ubuntu 24.04 / Debian 12 refuse a pip install into
# the distro python (PEP 668). --no-venv keeps the old behaviour and only works
# where that gate is absent. The host agent never needs any of this — it is
# stdlib-only.
#
# Nothing here deletes existing config: the Caddyfile is included from a separate
# file and the nginx site is a drop-in, so an existing front door is untouched.
set -euo pipefail

usage() {
  sed -n '2,20p' "$0" | sed 's/^# \{0,1\}//'
  cat <<'EOF'

  --lan-ip ADDR        the address LAN browsers will use (added to the
                       certificate SAN); default: detected from this host
EOF
}

PREFIX=/opt/workstation-pulse
# Ports come from WP_* env (the app/config.py convention), mirroring
# deploy/install-user.sh. Precedence: env, then a recorded artifact (the
# inheritance block below), then the built-in default. An explicit --proxy-port
# / --collector-port flag (parsed below) overrides all three.
PROXY_PORT="${WP_PROXY_PORT:-8443}"
COLLECTOR_PORT="${WP_COLLECTOR_PORT:-8090}"
FLAVOUR=caddy
AGENT_ONLY=0
# set only when the operator names the flag, so a bare re-run can inherit what a
# previous run installed rather than reverting the ports to the built-in defaults
PROXY_PORT_SET=0
COLLECTOR_PORT_SET=0

while [[ $# -gt 0 ]]; do
  case "$1" in
    --nginx)         FLAVOUR=nginx; shift ;;
    --caddy)         FLAVOUR=caddy; shift ;;
    --proxy-port)    PROXY_PORT="$2"; PROXY_PORT_SET=1; shift 2 ;;
    --collector-port) COLLECTOR_PORT="$2"; COLLECTOR_PORT_SET=1; shift 2 ;;
    --prefix)        PREFIX="$2"; shift 2 ;;
    --agent-only)    AGENT_ONLY=1; shift ;;
    --lan-ip)        LAN_IP="$2"; shift 2 ;;
    --no-venv)       USE_VENV=0; shift ;;
    -h|--help)     usage; exit 0 ;;
    *) echo "[install] unknown option: $1" >&2; exit 2 ;;
  esac
done

# Inherit the ports a previous run installed. Both are baked into artifacts this
# script itself writes (the collector unit's --port, the generated Caddyfile's
# site line), so a bare re-run of `sudo ./deploy/install.sh` after
# `--proxy-port 9443 --collector-port 8190` used to regenerate everything on
# 8443/8090 and reload Caddy — a silent move of a live origin every LAN client,
# agent and Canvas App is already pointing at. This is the same class of bug as
# the rootless installer discarding stack.env.
if [[ $COLLECTOR_PORT_SET -eq 0 && -f /etc/systemd/system/workstation-pulse.service ]]; then
  rec="$(sed -n 's/.*--port \([0-9]\+\).*/\1/p' /etc/systemd/system/workstation-pulse.service | head -1)"
  [[ -n "$rec" && "$rec" != "8090" ]] && { COLLECTOR_PORT="$rec"; echo "[install] keeping the recorded collector port: $rec (override with --collector-port)"; }
fi
if [[ $PROXY_PORT_SET -eq 0 ]]; then
  for cf in /etc/caddy/workstation-pulse.caddyfile /etc/nginx/sites-enabled/workstation-pulse.conf; do
    [[ -f "$cf" ]] || continue
    # caddy form: "localhost:PORT, …";  nginx form: "listen PORT ssl;"
    rec="$(sed -n 's/^[[:space:]]*\(localhost:\|listen \)\([0-9]\+\).*/\2/p' "$cf" | head -1)"
    [[ -n "$rec" && "$rec" != "8443" ]] && { PROXY_PORT="$rec"; echo "[install] keeping the recorded proxy port: $rec (override with --proxy-port)"; break; }
  done
fi

SUDO=""
if [[ $EUID -ne 0 ]]; then
  if command -v sudo >/dev/null 2>&1; then SUDO="sudo"; else
    echo "[install] needs root (or sudo) to install services" >&2; exit 1; fi
fi
run() { $SUDO "$@"; }
repo="$(cd "$(dirname "$0")/.." && pwd)"
# shellcheck source=lib/lan-ip.sh
. "$repo/deploy/lib/lan-ip.sh"
# shellcheck source=lib/caddy-compat.sh
. "$repo/deploy/lib/caddy-compat.sh"
WP_VENV_LOG_PREFIX="[install]"
# The venv lives in the *installed* tree, not in the checkout, so the collector
# unit's interpreter is inside the prefix it already points at.
VENV_DIR="$PREFIX/venv"
COLLECTOR_PY="$VENV_DIR/bin/python"
USE_VENV=1

# The address a LAN browser will paste, which becomes a certificate SAN. Set it
# with --lan-ip when this box has several addresses and the firewall only opens
# one of them.
LAN_IP="${WP_LAN_IP:-}"
echo "[install] repo=$repo flavour=$FLAVOUR proxy=:$PROXY_PORT collector=127.0.0.1:$COLLECTOR_PORT"

# ---------------------------------------------------------------- prerequisites
need() { command -v "$1" >/dev/null 2>&1 || { echo "[install] missing required command: $1" >&2; exit 1; }; }
need python3
need systemctl

# ---------------------------------------------------------------- 1. collector
echo "[install] 1/4 collector: $PREFIX"
run mkdir -p "$PREFIX"
for item in run.sh README.md; do
  [[ -e "$repo/$item" ]] && run cp -a "$repo/$item" "$PREFIX/"
done
# run.sh sources deploy/lib/*.sh (venv + caddy gate); without the library the
# installed run.sh cannot resolve its own interpreter.
if [[ -d "$repo/deploy/lib" ]]; then
  run install -d -m 0755 "$PREFIX/deploy"
  run cp -a "$repo/deploy/lib" "$PREFIX/deploy/"
fi
# backend is copied without its runtime state: backend/data holds a SQLite DB
# (node tokens, BMC passwords) and backend/certs a TLS key, and a plain `cp -a`
# from a checkout that has been run locally would overwrite whatever the install
# already has with the developer's copy.
run install -d -m 0700 "$PREFIX/backend"
( cd "$repo/backend" && tar cf - --exclude=./data --exclude=./certs \
    --exclude=__pycache__ . ) | run tar xf - -C "$PREFIX/backend"
# FastAPI serves the built dashboard from <prefix>/frontend/dist (WP_FRONTEND_DIST),
# so it has to be copied or the install gives you a working API on a 404 page.
if [[ -d "$repo/frontend/dist" ]]; then
  run rm -rf "$PREFIX/frontend/dist"
  run install -d -m 0755 "$PREFIX/frontend"
  run cp -a "$repo/frontend/dist" "$PREFIX/frontend/dist"
else
  echo "[install] frontend/dist is not built — the collector would serve the API but 404 the dashboard." >&2
  echo "[install] build it first:  ./run.sh build   (then re-run this script)" >&2
  exit 1
fi
if [[ -d "$repo/apps/workstation-pulse/dist" ]]; then
  run cp -a "$repo/apps/workstation-pulse/dist" "$PREFIX/apps-dist"
else
  echo "[install] note: apps/workstation-pulse/dist not built yet; only needed for the Canvas App" >&2
fi
# Python environment for the collector.
#
# A bare `pip install` on Ubuntu 24.04 / Debian 12 is refused by PEP 668
# ("error: externally-managed-environment"): the distro marks its interpreter
# EXTERNALLY-MANAGED, and that applies to root installs too. So the dependencies
# go into an isolated venv inside $PREFIX, and the collector unit's ExecStart is
# rewritten to that interpreter. `--break-system-packages` is deliberately not
# used: it lets pip overwrite files apt owns on a machine running Incus.
if [[ $USE_VENV -eq 1 ]]; then
  echo "[install] python dependencies (isolated venv: $VENV_DIR)"
  # sudo strips the operator's environment, so WP_VENV_ISOLATED has to be passed
  # through explicitly or the knob only works under the rootless installer.
  run env "WP_VENV_ISOLATED=${WP_VENV_ISOLATED:-0}" "WP_PYTHON_BASE=${WP_PYTHON_BASE:-python3}" bash -c "
    set -uo pipefail
    source '$repo/deploy/lib/venv.sh'
    wp_venv_create '$VENV_DIR' '$repo/backend/requirements.txt'
    wp_optional_deps_report '$VENV_DIR/bin/python'" \
    || { echo "[install] no usable python environment for the collector." >&2; exit 1; }
else
  # systemd does no PATH lookup on ExecStart, so record an absolute interpreter.
  COLLECTOR_PY="${WP_PYTHON:-python3}"
  if [[ "$COLLECTOR_PY" != */* ]] && command -v "$COLLECTOR_PY" >/dev/null 2>&1; then
    COLLECTOR_PY="$(command -v "$COLLECTOR_PY")"
  fi
  if ! run test -x "$COLLECTOR_PY"; then
    echo "[install] --no-venv: '$COLLECTOR_PY' is not executable" >&2; exit 1
  fi
  echo "[install] python dependencies (--no-venv: $COLLECTOR_PY, system interpreter)"
  run "$COLLECTOR_PY" -m pip install --quiet --disable-pip-version-check \
    -r "$repo/backend/requirements.txt" || {
    # PEP 668 refuses this on Ubuntu 24.04/Debian 12. Only continue if the imports
    # really are available; otherwise the collector unit starts and dies.
    run "$COLLECTOR_PY" -c 'import fastapi, uvicorn, psutil, aiosqlite, websockets, httpx' || {
      echo "[install] $COLLECTOR_PY has no collector dependencies and pip refused to add them." >&2
      echo "[install] re-run without --no-venv to get an isolated venv." >&2
      exit 1; }
  }
fi

run cp "$repo/deploy/workstation-pulse.service" /etc/systemd/system/
# Localise the unit to this install. The template hardcodes /opt/workstation-pulse,
# so an --prefix install used to hand systemd a WorkingDirectory that no installer
# created: the unit fails at start and Restart=always flaps it. Same for the
# interpreter — match it by its `…/venv/bin/python` suffix rather than a literal
# path, so the rewrite cannot silently become a no-op if the template moves.
if [[ "$PREFIX" != "/opt/workstation-pulse" ]]; then
  run sed -i "s#/opt/workstation-pulse#$PREFIX#g" /etc/systemd/system/workstation-pulse.service
fi
if [[ $USE_VENV -eq 1 ]]; then
  run test -x "$COLLECTOR_PY" || { echo "[install] $COLLECTOR_PY missing after the venv step." >&2; exit 1; }
fi
run sed -i "s#^ExecStart=[^ ]*/venv/bin/python #ExecStart=$COLLECTOR_PY #" \
  /etc/systemd/system/workstation-pulse.service
unit_py="$(run sed -n 's/^ExecStart=\([^ ]*\) .*/\1/p' /etc/systemd/system/workstation-pulse.service | head -1)"
run test -x "$unit_py" || { echo "[install] collector unit names '$unit_py', which is not executable." >&2; exit 1; }
unit_wd="$(run sed -n 's/^WorkingDirectory=//p' /etc/systemd/system/workstation-pulse.service | head -1)"
run test -d "$unit_wd" || { echo "[install] collector unit's WorkingDirectory '$unit_wd' does not exist." >&2; exit 1; }
if [[ "$COLLECTOR_PORT" != "8090" ]]; then
  # Without this the unit keeps binding 8090 and --collector-port is a no-op.
  run sed -i "s#--port 8090#--port $COLLECTOR_PORT#g; s#^Environment=WP_PORT=8090#Environment=WP_PORT=$COLLECTOR_PORT#" \
    /etc/systemd/system/workstation-pulse.service
fi
run cp "$repo/deploy/workstation-pulse-agent.service" /etc/systemd/system/
run mkdir -p /etc/workstation-pulse
run chmod 700 /etc/workstation-pulse
[[ -e /etc/workstation-pulse/env ]] || run tee /etc/workstation-pulse/env >/dev/null <<'ENV'
# Optional secrets for the collector, mode 0600.
# WP_NODE_TOKEN here is NOT used by the collector; agents carry their own.
# Set WP_REQUIRE_NODE_TOKEN=0 only to deliberately accept tokenless agents.
ENV
run chmod 600 /etc/workstation-pulse/env

if [[ $AGENT_ONLY -eq 1 ]]; then
  run systemctl daemon-reload
  run systemctl enable --now workstation-pulse-agent
  echo "[install] agent enabled. Give it the node token:"
  echo "          systemctl edit workstation-pulse-agent  ->  [Service]"
  echo "          Environment=WP_NODE_TOKEN=<token from the dashboard>"
  exit 0
fi

# ---------------------------------------------------------------- 2. proxy
# Package installs are distro-aware so rpm-family hosts (RHEL/Rocky/Fedora, where
# Caddy has been in the default repos since Fedora 36 / EPEL 8) get the same
# one-command path as Debian/Ubuntu.
pkg_install() {
  local name="$1"
  if command -v apt-get >/dev/null 2>&1; then run apt-get install -y -q "$name"
  elif command -v dnf >/dev/null 2>&1; then run dnf install -y "$name"
  elif command -v yum >/dev/null 2>&1; then run yum install -y "$name"
  elif command -v apk >/dev/null 2>&1; then run apk add "$name"
  else return 1; fi
}

# Explicit flag wins; else the address a previous run recorded in the caddy
# drop-in (it is baked into the certificate's IP SAN and into the origin the
# browser dials, so re-detecting on a multi-homed box would silently re-mint a
# certificate that no client trusts); else fresh detection.
lan=""
if [[ -z "$LAN_IP" && -f /etc/systemd/system/caddy.service.d/workstation-pulse.conf ]]; then
  lan="$(sed -n 's/^Environment=WP_LAN_IP=//p' /etc/systemd/system/caddy.service.d/workstation-pulse.conf | head -1)"
  [[ -n "$lan" ]] && echo "[install] keeping the recorded LAN address: $lan (override with --lan-ip)"
fi
[[ -z "$lan" ]] && lan="$(wp_lan_ip || true)"
[[ -n "$LAN_IP" ]] && lan="$LAN_IP"
if [[ -n "$lan" ]]; then
  echo "[install] LAN origin address: $lan"
  echo "[install]   (other addresses here: $(wp_all_ips | tr '\n' ' '))"
else
  echo "[install] no LAN address detected; the proxy will only serve loopback/hostname names." >&2
  echo "[install]   pass --lan-ip <address> to publish https://<ip>:$PROXY_PORT" >&2
fi

case "$FLAVOUR" in
  caddy)
    if ! command -v caddy >/dev/null 2>&1; then
      echo "[install] installing caddy"
      pkg_install caddy || {
        echo "[install] no caddy package for this distro. Pick one:" >&2
        echo "  a) install Caddy properly: https://caddyserver.com/docs/install" >&2
        echo "     (distro repo, or a pinned static binary from a GitHub release:" >&2
        echo "      caddy_<ver>_linux_amd64.tar.gz -> /usr/local/bin/caddy; re-run this script)" >&2
        echo "  b) bring up https with no proxy at all:  WP_TLS=1 ./run.sh" >&2
        echo "  c) use nginx instead:                    sudo ./deploy/install.sh --nginx" >&2
        exit 1; }
    fi
    run install -d -m 0755 /var/log/caddy
    run cp "$repo/deploy/reverse-proxy/Caddyfile" /etc/caddy/workstation-pulse.caddyfile
    # {$WP_LAN_IP:127.0.0.1} in that file decides both the extra site address and
    # `default_sni`. A browser that pastes an IP literal sends no SNI (RFC 6066),
    # so without default_sni the handshake has nothing to select the IP
    # certificate on and https://<ip>:$PORT fails while https://<name>:$PORT works.
    # The value must be the address the browser dials, hence a drop-in rather
    # than a guess at runtime.
    if [[ -n "$lan" ]]; then
      run install -d -m 0755 /etc/systemd/system/caddy.service.d
      printf '[Service]\nEnvironment=WP_LAN_IP=%s\n' "$lan" \
        | run tee /etc/systemd/system/caddy.service.d/workstation-pulse.conf >/dev/null
      run systemctl daemon-reload
    fi
    if [[ "$PROXY_PORT" != "8443" ]]; then
      run sed -i "s/:8443/:$PROXY_PORT/g" /etc/caddy/workstation-pulse.caddyfile
    fi
    if [[ "$COLLECTOR_PORT" != "8090" ]]; then
      # The proxy must front *this* collector: a stale 8090 upstream points at a
      # different process/DB, so agent pushes fail token auth with good tokens.
      run sed -i "s#reverse_proxy 127.0.0.1:8090#reverse_proxy 127.0.0.1:$COLLECTOR_PORT#g" \
        /etc/caddy/workstation-pulse.caddyfile
    fi
    if [[ ! -f /etc/caddy/Caddyfile ]] || ! grep -q workstation-pulse.caddyfile /etc/caddy/Caddyfile; then
      run printf 'import /etc/caddy/workstation-pulse.caddyfile\n' >>/etc/caddy/Caddyfile
    fi
    run caddy validate --config /etc/caddy/Caddyfile
    # Validate proves it parses; the gate proves the loggers that will actually run
    # scrub credentials. A distro Caddy older than 2.8 cannot even parse the
    # shorthand filter form, and one that ignores the block would leak node tokens
    # into the journal, so refusing to start is the safe answer.
    # The shipped Caddyfile also turns automatic HTTP->HTTPS redirects off, because
    # they bind :80. This install runs the distro caddy.service, which does carry
    # CAP_NET_BIND_SERVICE, so an operator who wants port-80 redirects back can
    # delete that line and re-run as
    #   sudo WP_ALLOW_PORT80_REDIRECTS=1 ./deploy/install.sh
    # The rootless installer has no such opt-out: a user unit cannot bind :80.
    if ! WP_LAN_IP="${lan:-127.0.0.1}" wp_caddy_gate "$(command -v caddy)" /etc/caddy/workstation-pulse.caddyfile; then
      echo "[install] refusing to start Caddy: its log scrubbing could not be verified." >&2
      echo "[install] Install a Caddy >= 2.8 (https://caddyserver.com/docs/install) and re-run." >&2
      exit 1
    fi
    if ! run systemctl enable --now caddy; then
      echo "[install] no 'caddy' systemd unit; start the proxy yourself:" >&2
      echo "          caddy run --config /etc/caddy/Caddyfile" >&2
    else
      run systemctl reload caddy 2>/dev/null || true
    fi
    # Caddy's local root CA: browsers need it once (`sudo caddy trust`), and the
    # host agents need it as --ca-bundle / WP_CA_BUNDLE.
    CA="$(run find /var/lib/caddy/.local/share/caddy /root/.local/share/caddy -path '*pki/authorities/local/root.crt' 2>/dev/null | head -1 || true)"
    if [[ -n "$CA" ]]; then
      run cp "$CA" /etc/ssl/certs/workstation-pulse-ca.crt
      # A bare copy into /etc/ssl/certs is NOT trusted until the hash symlink is
      # regenerated, so anchor it properly for the distro.
      if command -v update-ca-certificates >/dev/null 2>&1; then
        run cp "$CA" /usr/local/share/ca-certificates/workstation-pulse-ca.crt
        run update-ca-certificates >/dev/null
      elif command -v trust >/dev/null 2>&1; then
        run trust anchor --store "$CA" >/dev/null
      fi
      echo "[install] local CA exported to /etc/ssl/certs/workstation-pulse-ca.crt (agents: WP_CA_BUNDLE=that path)"
      run caddy trust 2>/dev/null || echo "[install] run 'sudo caddy trust' to add the CA to the browser store" >&2
    else
      echo "[install] could not locate Caddy's local root CA; export it manually before" >&2
      echo "[install] pointing agents at https (WP_CA_BUNDLE) or browsers at the proxy." >&2
    fi
    UPSTREAM="https://localhost:$PROXY_PORT"
    ;;
  nginx)
    if ! command -v nginx >/dev/null 2>&1; then
      pkg_install nginx || { echo "[install] nginx install failed on this distro" >&2; exit 1; }
    fi
    run install -d -m 0700 /etc/nginx/ssl
    if [[ ! -f /etc/nginx/ssl/wp-crt.pem ]]; then
      run openssl req -x509 -newkey rsa:2048 -nodes -sha256 -days 825 \
        -keyout /etc/nginx/ssl/wp-key.pem -out /etc/nginx/ssl/wp-crt.pem \
        -subj "/CN=workstation-pulse" \
        -addext "subjectAltName=DNS:localhost,IP:127.0.0.1,DNS:$(hostname)${lan:+,IP:$lan}"
    fi
    # Debian/Ubuntu ship nginx with sites-enabled/ included from nginx.conf; on
    # rpm-family hosts drop this file into /etc/nginx/conf.d/ instead and remove the
    # bare `server {` wrapper assumptions noted at the top of the file.
    if [[ -d /etc/nginx/sites-enabled ]]; then
      run cp "$repo/deploy/reverse-proxy/nginx.conf" /etc/nginx/sites-enabled/workstation-pulse.conf
    else
      echo "[install] /etc/nginx/sites-enabled not found; installing to conf.d/" >&2
      run cp "$repo/deploy/reverse-proxy/nginx.conf" /etc/nginx/conf.d/workstation-pulse.conf
    fi
    site=/etc/nginx/sites-enabled/workstation-pulse.conf
    [[ -f "$site" ]] || site=/etc/nginx/conf.d/workstation-pulse.conf
    [[ "$PROXY_PORT" == "8443" ]] || run sed -i "s/listen 8443 ssl/listen $PROXY_PORT ssl/" "$site"
    [[ "$COLLECTOR_PORT" == "8090" ]] || run sed -i "s#proxy_pass http://127.0.0.1:8090#proxy_pass http://127.0.0.1:$COLLECTOR_PORT#" "$site"
    if [[ -n "$lan" ]]; then
      # nginx has no default_sni equivalent: the IP must be a server_name, and
      # the default server handles clients that send no SNI at all.
      run sed -i "s/^    server_name localhost;/    server_name localhost $lan;/" "$site"
    fi
    run nginx -t
    run systemctl enable --now nginx
    run systemctl reload nginx
    UPSTREAM="https://localhost:$PROXY_PORT"
    ;;
esac

# ---------------------------------------------------------------- 3. collector service
run systemctl daemon-reload
run systemctl enable --now workstation-pulse
sleep 3

# ---------------------------------------------------------------- 4. verify the loop
# Same reasoning as the rootless installer: on a first start Caddy mints its local
# CA and one certificate per site name, which can take longer than any fixed
# sleep. Retry before declaring the loop broken.
code=""
for _ in $(seq 1 30); do
  # `|| true` (not `|| echo 000`): install.sh runs under `set -e`, and curl already
  # prints 000 for a failed request, so echoing another code produced `000000`.
  code="$(curl -s -o /dev/null -m 8 -w '%{http_code}' "$UPSTREAM/api/health" 2>/dev/null || true)"
  [[ "$code" == "200" ]] && break
  sleep 1
done
echo
echo "[install] $UPSTREAM/api/health -> HTTP $code"
if [[ "$code" == "200" ]]; then
  echo "[install] proxy -> collector loop verified"
else
  echo "[install] the loop did NOT answer. Check:" >&2
  echo "  journalctl -u workstation-pulse -n 40     (collector)" >&2
  echo "  journalctl -u $FLAVOUR -n 40              (proxy)" >&2
  echo "  ss -ltnp | grep -E ':$PROXY_PORT|:$COLLECTOR_PORT'" >&2
fi
echo
echo "[install] done."
echo "  dashboard        $UPSTREAM"
echo "  from another host https://$lan:$PROXY_PORT   (needs the CA trusted there)"
echo "  collector is on 127.0.0.1:$COLLECTOR_PORT only — verify nothing else listens:"
echo "      ss -ltnp | grep $COLLECTOR_PORT     # must show 127.0.0.1, never 0.0.0.0"
echo
echo "  next: add the node token to each agent"
echo "      systemctl edit workstation-pulse-agent   # Environment=WP_NODE_TOKEN=..."
echo "      systemctl restart workstation-pulse-agent"
echo "  then set the Agent Canvas App collector origin:"
echo "      https://$lan:$PROXY_PORT   # from a browser on another machine (trust the CA)"
echo "      $UPSTREAM           # only from a browser on THIS machine"
