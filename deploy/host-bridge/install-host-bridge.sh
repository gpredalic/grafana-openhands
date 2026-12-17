#!/usr/bin/env bash
# Install the Workstation Pulse host bridge on the machine that owns the LAN.
#
#   curl -fsSL <raw-url>/install-host-bridge.sh | bash -s -- --container wp-collector
#
# What it does:
#   1. copies wp-host-bridge.py AND its sibling Python modules (wp_discovery.py,
#      etc.) into ~/.local/share/workstation-pulse/bridge/ so the bridge's
#      imports resolve from the installed copy
#   2. finds the collector container's current Incus-side address
#   3. proves the proxy behind that address is actually healthy (--probe)
#   4. installs a systemd *user* unit (plus linger) so it starts at boot and
#      restarts on failure; falls back to a nohup start when there is no user
#      manager, and says so instead of pretending
#   5. prints the origin to paste into Agent Canvas
#
# No sudo: the bridge listens on an unprivileged port and everything it writes
# lives under $HOME. Root is only needed if you want port 443.
set -uo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# The LAN address has to agree with the certificate the proxy serves, so the same
# resolver the collector installers use decides it here too (see lib/lan-ip.sh).
# This script is also curl-piped, where no repo checkout exists: fall back to an
# inline scan in that case rather than failing.
if [[ -f "$HERE/../lib/lan-ip.sh" ]]; then
  # shellcheck source=lib/lan-ip.sh
  . "$HERE/../lib/lan-ip.sh"
  HAVE_HELPER=1
else
  HAVE_HELPER=0
fi
LAN_IP="${WP_LAN_IP:-}"
CA_FILE="${WP_BRIDGE_CA:-}"

CONTAINER="${WP_BRIDGE_CONTAINER:-}"     # Incus container holding collector+proxy
CONTAINER_IP="${WP_BRIDGE_CONTAINER_IP:-}"
PROXY_PORT="${WP_BRIDGE_PROXY_PORT:-8543}"
# 8543 by default: 8443 on an Incus host is already the Incus daemon's REST API.
LISTEN_PORT="${WP_BRIDGE_LISTEN_PORT:-8543}"
ALLOW="${WP_BRIDGE_ALLOW:-}"             # CIDRs; empty = keep the bridge default
LISTEN_HOST="0.0.0.0"
WITH_REFRESH=1

usage() {
  sed -n '2,20p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'
  cat <<'EOF'

Options:
  --container NAME        Incus container running the collector + TLS proxy
  --container-ip IP       skip Incus lookup and pin the address (use when the
                          host has no incus CLI, e.g. Incus is in a VM)
  --proxy-port PORT       TLS proxy port inside/behind that address (default 8543)
  --listen-port PORT      LAN port to publish (default 8543; 8443 is Incus's own
                          API port, 443 needs root)
  --listen-host HOST      bind address (default 0.0.0.0)
  --allow CIDR[,CIDR]     IPv4 allowlist (default: RFC1918 + loopback)
  --lan-ip IP             the address browsers dial (printed as the origin);
                          default: detected on this host
  --ca FILE               proxy root CA, used by the refresh timer to verify the
                          certificate the way a browser does; default: detected
  --no-refresh            do not install the address-refresh timer
  -h, --help              this text
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --container)     CONTAINER="$2"; shift 2 ;;
    --container-ip)  CONTAINER_IP="$2"; shift 2 ;;
    --proxy-port)    PROXY_PORT="$2"; shift 2 ;;
    --listen-port)   LISTEN_PORT="$2"; shift 2 ;;
    --listen-host)   LISTEN_HOST="$2"; shift 2 ;;
    --allow)         ALLOW="$2"; shift 2 ;;
    --lan-ip)        LAN_IP="$2"; shift 2 ;;
    --ca)            CA_FILE="$2"; shift 2 ;;
    --no-refresh)    WITH_REFRESH=0; shift ;;
    -h|--help)       usage; exit 0 ;;
    *) echo "unknown option: $1" >&2; usage >&2; exit 2 ;;
  esac
done

BASE="${XDG_DATA_HOME:-$HOME/.local/share}/workstation-pulse"
BRIDGE_DIR="$BASE/bridge"
CONF="$HOME/.config/workstation-pulse/bridge.env"
PIDFILE="$BASE/bridge.pid"
UNIT_DIR="$HOME/.config/systemd/user"
log() { printf '%s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

command -v python3 >/dev/null 2>&1 || die "python3 is required on this host"
PYVER="$(python3 -c 'import sys; print("%d.%d" % sys.version_info[:2])')"
log "python3 $PYVER"

mkdir -p "$BRIDGE_DIR" || die "cannot create $BRIDGE_DIR"
# Copy every sibling Python module that lives next to this installer into the
# target dir, NOT just wp-host-bridge.py. wp-host-bridge.py imports the
# stdlib-only sibling module wp_discovery (and may import more in future), so
# copying a single file makes `--self-test` (and every run) crash with
# ModuleNotFoundError. Loop over all *.py here so any current or future sibling
# module is installed alongside the bridge. wp-host-bridge.py and wp_discovery.py
# are required (die if a copy fails); other siblings are best-effort.
required_modules="wp-host-bridge.py wp_discovery.py"
for src in "$HERE"/*.py; do
  [ -e "$src" ] || continue
  base="$(basename "$src")"
  if cp "$src" "$BRIDGE_DIR/$base"; then
    :
  else
    case " $required_modules " in
      *" $base "*) die "copy failed: $base" ;;
      *) log "warning: could not copy optional sibling $base" ;;
    esac
  fi
done
# Fail fast if a required module is somehow missing after the copy loop.
for req in $required_modules; do
  [ -e "$BRIDGE_DIR/$req" ] || die "required module missing after copy: $req"
done
chmod 0755 "$BRIDGE_DIR"/*.py
log "installed $BRIDGE_DIR/wp-host-bridge.py (+ siblings: $(cd "$BRIDGE_DIR" && ls *.py | tr '\n' ' '))"

# built-in gates must pass on the copy that will actually run
python3 "$BRIDGE_DIR/wp-host-bridge.py" --self-test -q || die "bridge self-test failed"
log "self-test: ok"

# ---- resolve where the collector proxy lives --------------------------------
have_incus=0
command -v incus >/dev/null 2>&1 && have_incus=1

# Every IPv4 the container reports, in the order `incus list` printed them.
# The IPV4 column's cell is "<address> (<network name>)" per address, joined by
# newlines inside one quoted CSV field. (Verified against the Incus source,
# cmd/incus/list.go ip4ColumnData: there is no "static:"/"dynamic:" marker in the
# output, so an earlier grep for one never matched and silently fell through to
# "take the first address", which on a multi-NIC container can be an unreachable
# one.) Header text contains no IPv4, so it cannot be mistaken for an address.
container_ips() {
  local csv
  csv="$(incus list "$CONTAINER" -c 4 --format=csv 2>/dev/null)" || return 1
  [[ -n "$csv" ]] || return 1
  printf '%s' "$csv" | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}'
}

resolve_container_ip() {
  # Prefer an address this host can actually reach, then any reported one. A
  # container on two networks (an Incus bridge plus a macvlan/LAN) otherwise
  # resolves to whichever `incus list` happened to print first, and a relay
  # pointed at an unroutable address shows the browser a hung socket.
  local ip picked=""
  while read -r ip; do
    [[ -n "$ip" ]] || continue
    if probe_reachable "$ip"; then
      printf '%s' "$ip"
      return 0
    fi
    [[ -n "$picked" ]] || picked="$ip"
  done < <(container_ips)
  [[ -n "$picked" ]] || return 1
  printf '%s' "$picked"
}

# A TCP connect says more than any string match: it proves this host has a route
# to that address. Port is the proxy's; a refused connection still means routed.
probe_reachable() {
  python3 - "$1" "$PROXY_PORT" <<'PY'
import socket, sys
try:
    s = socket.create_connection((sys.argv[1], int(sys.argv[2])), 2)
except OSError as exc:
    # ECONNREFUSED / ECONNRESET still prove the address is reachable.
    sys.exit(0 if getattr(exc, "errno", None) in (111, 104) else 1)
s.close()
PY
}

if [[ -z "$CONTAINER_IP" && -n "$CONTAINER" && "$have_incus" == 1 ]]; then
  CONTAINER_IP="$(resolve_container_ip || true)"
  [[ -n "$CONTAINER_IP" ]] && log "container $CONTAINER -> $CONTAINER_IP"
fi

# ---- zero-arg auto-discovery ------------------------------------------------
# When neither --container nor --container-ip was given, the installer used to
# die with "could not determine the collector proxy address". Instead, wire the
# sibling discovery module (wp_discovery.py, stdlib-only, already copied into
# $BRIDGE_DIR above) in directly: it inspects the Incus runtime/CLI for active
# collector/proxy instances, queries mDNS/DNS-SD (_telemetry-bridge._tcp.local),
# listens for the UDP beacon, and falls back to a DNS SRV lookup. The first hit
# wins and its origin is printed, so the operator sees where the proxy was found.
#
# This path is the zero-arg default and must work on BOTH a systemd-user host
# and a host with no user manager (NixOS, containers, minimal images): discovery
# is pure Python over the network/runtime and touches neither systemd nor the
# user bus, so the same code runs before the systemd/nohup branch below decides
# how the relay is actually started.
#
# The discovery module returns {"origin": "http(s)://host:port", "via": ...}.
# The relay dials host:port, so the scheme is stripped here (urlsplit handles
# IPv6 literals and a missing port correctly). PROXY_PORT is only used when the
# discovered origin carries no port of its own.
discover_collector_ip() {
  python3 - "$BRIDGE_DIR" "$PROXY_PORT" <<'PY'
import os, sys
bridge_dir, proxy_port = sys.argv[1], sys.argv[2]
# The installer copies every sibling .py into $BRIDGE_DIR; import from there so
# the module the bridge will actually use is the one consulted here.
sys.path.insert(0, bridge_dir)
try:
    import wp_discovery
except ImportError as exc:
    sys.stderr.write("discovery module unavailable: %s\n" % exc)
    sys.exit(1)
try:
    found = wp_discovery.discover_collector(
        secret=os.environ.get("WP_DISCOVERY_SECRET", ""),
        timeout=float(os.environ.get("WP_BRIDGE_DISCOVERY_TIMEOUT", "3")))
except Exception as exc:  # a discovery layer must never crash the installer
    sys.stderr.write("discovery failed: %s\n" % exc)
    sys.exit(1)
if not found:
    sys.exit(1)
origin = found.get("origin", "")
# urlsplit is stdlib and parses IPv6 literals and a missing port correctly.
from urllib.parse import urlsplit
try:
    parts = urlsplit(origin if "//" in origin else "http://" + origin)
except ValueError:
    sys.exit(1)
host = parts.hostname or ""
port = str(parts.port) if parts.port else ""
if not host:
    sys.exit(1)
if not port:
    port = proxy_port
# Print "host port" on one line; the installer splits it.
print("%s %s" % (host, port))
PY
}

if [[ -z "$CONTAINER_IP" && -z "$CONTAINER" ]]; then
  # True zero-arg path: no container name, no pinned address. Ask discovery.
  log ""
  log "no --container / --container-ip given: discovering the collector proxy"
  log "  (Incus runtime, mDNS/DNS-SD _telemetry-bridge._tcp.local, UDP beacon, DNS SRV)"
  DISCOVERED="$(discover_collector_ip || true)"
  if [[ -n "$DISCOVERED" ]]; then
    CONTAINER_IP="${DISCOVERED%% *}"
    DISCOVERED_PORT="${DISCOVERED##* }"
    [[ -n "$DISCOVERED_PORT" && "$DISCOVERED_PORT" != "$CONTAINER_IP" ]] && PROXY_PORT="$DISCOVERED_PORT"
    log "discovered collector proxy -> $CONTAINER_IP:$PROXY_PORT"
  else
    log "no collector found via any discovery layer."
  fi
fi

[[ -n "$CONTAINER_IP" ]] || die \
"could not determine the collector proxy address.
  Discovery (Incus runtime, mDNS/DNS-SD, UDP beacon, DNS SRV) found nothing.
  Either:  --container <incus-container-name>   (needs the incus CLI on this host)
  Or:      --container-ip <address>             (when Incus runs elsewhere)
  The address must be reachable from *this* host: for a bridge network
  (10.x/172.16.x) that usually means the host's own address on that bridge,
  with the proxy listening on it (not only on loopback)."

if [[ "$HAVE_HELPER" == 1 ]]; then
  LAN_ADDR="$(wp_lan_ip || true)"
else
  LAN_ADDR=""
  for iface in $(ls /sys/class/net 2>/dev/null); do
    [[ "$iface" == "lo" || "$iface" == docker* || "$iface" == br-* ]] && continue
    addr="$(ip -4 -o addr show "$iface" 2>/dev/null | awk '{print $4}' | cut -d/ -f1 | head -1)"
    [[ -n "$addr" ]] && { LAN_ADDR="$addr"; break; }
  done
  [[ -n "$LAN_ADDR" ]] || LAN_ADDR="$(hostname -I 2>/dev/null | awk '{print $1}')"
fi
[[ -n "$LAN_IP" ]] && LAN_ADDR="$LAN_IP"

# The refresh timer verifies the served certificate; that needs the CA that
# issued it. Look in the places the collectors' installers export it.
find_ca() {
  local c
  for c in \
    "$HOME/.local/share/workstation-pulse/caddy/pki/authorities/local/root.crt" \
    /etc/ssl/certs/workstation-pulse-ca.crt \
    /usr/local/share/ca-certificates/workstation-pulse-ca.crt \
    /var/lib/caddy/.local/share/caddy/pki/authorities/local/root.crt; do
    [[ -f "$c" ]] && { printf '%s' "$c"; return 0; }
  done
  c="$(find "$HOME/.local/share/caddy" -path '*pki/authorities/local/root.crt' 2>/dev/null | head -1)"
  [[ -n "$c" ]] && { printf '%s' "$c"; return 0; }
  return 1
}
if [[ -z "$CA_FILE" ]]; then CA_FILE="$(find_ca || true)"; fi

# ---- prove the path works before installing anything ------------------------
# The probe dials the *container* address but presents the *LAN* name for TLS,
# SNI and Host. Both halves matter and they are not the same string: the proxy
# matches requests on the Host header, so presenting the container address gets
# Caddy's own empty 200 (measured: 0 bytes) and reads as "the collector is down"
# when it is perfectly healthy.
probe_upstream() {
  local name="${1:-}" args=(--probe "$CONTAINER_IP:$PROXY_PORT")
  [[ -n "$name" ]] && args+=(--probe-name "$name")
  [[ -n "$CA_FILE" && -f "$CA_FILE" ]] && args+=(--probe-ca "$CA_FILE")
  python3 "$BRIDGE_DIR/wp-host-bridge.py" "${args[@]}"
}

# Is the published port accepting TCP at all? Distinct from the end-to-end probe
# below: a relay that failed to bind is a different (and far worse) failure than
# one that is up but whose proxy lacks the certificate.
port_listening() {
  python3 - "$1" "$2" <<'PY'
import socket, sys
try:
    s = socket.create_connection((sys.argv[1], int(sys.argv[2])), 2)
except OSError:
    sys.exit(1)
s.close()
PY
}
log ""
log "probing $CONTAINER_IP:$PROXY_PORT as https://${LAN_ADDR:-$CONTAINER_IP}:$PROXY_PORT"
if probe_upstream "$LAN_ADDR"; then
  PROXY_OK=1
else
  PROXY_OK=0
  # Distinguish "nothing is there" from "there, but it has no certificate/site
  # for the LAN address yet" by retrying under a name the proxy always serves.
  if probe_upstream "localhost" >/dev/null 2>&1; then
    log ""
    log "the proxy IS up and serving the collector, but it does not answer for"
    log "  $LAN_ADDR"
    log "Installing the bridge anyway: browsers will fail the handshake until the"
    log "proxy is told which name to serve. For an Incus container that is"
    log "  incus config set ${CONTAINER:-<container>} environment.WP_LAN_IP=$LAN_ADDR && incus restart ${CONTAINER:-<container>}"
    log "(deploy/reverse-proxy/Caddyfile uses {\$WP_LAN_IP} for the site address and"
    log "default_sni; see the README section 'IP-literal origins')."
    PROXY_OK=later
  else
    die "the collector proxy at $CONTAINER_IP:$PROXY_PORT did not answer as expected.
  Common causes: the proxy is inside a network namespace this host cannot route
  to; it is bound to loopback only; or that port is the collector (8090), which
  is cleartext and deliberately never published. Nothing was installed."
  fi
fi

if [[ -n "$CA_FILE" ]]; then
  log "proxy root CA: $CA_FILE (used to verify the published certificate)"
else
  log "no proxy root CA found here: the certificate self-check will be skipped."
  log "  pass --ca <root.crt> to enable it."
fi

umask 077
mkdir -p "$(dirname "$CONF")"
{
  printf 'WP_BRIDGE_LISTEN=%s:%s\n' "$LISTEN_HOST" "$LISTEN_PORT"
  printf 'WP_BRIDGE_UPSTREAM=%s:%s\n' "$CONTAINER_IP" "$PROXY_PORT"
  printf 'WP_BRIDGE_STATUS_FILE=%s\n' "$BASE/bridge-status.json"
  [[ -n "$ALLOW" ]] && printf 'WP_BRIDGE_ALLOW=%s\n' "$ALLOW"
} > "$CONF.tmp"
# Re-running the installer is the supported way to move the bridge after the
# container's address changes, so a changed config must reach the running unit.
# An unchanged one must NOT restart it: that would drop every browser socket for
# nothing.
if [[ -f "$CONF" ]] && cmp -s "$CONF.tmp" "$CONF"; then
  CONFIG_CHANGED=0
  rm -f "$CONF.tmp"
  log ""
  log "$CONF unchanged"
else
  mv "$CONF.tmp" "$CONF"
  CONFIG_CHANGED=1
  log ""
  log "wrote $CONF"
fi

# ---- systemd user unit -----------------------------------------------------
user_manager=0
systemctl --user is-system-running >/dev/null 2>&1 && user_manager=1

if [[ "$user_manager" == 1 ]]; then
  mkdir -p "$UNIT_DIR"
  # The shipped unit spells the paths as %h/... ; this install may be under a
  # different $XDG_DATA_HOME or a --prefix-style override, so render the real
  # paths into the installed copy instead of assuming they agree. A unit that
  # ExecStarts a file that was never installed there fails at start and
  # Restart=always then flaps it forever.
  sed -e "s#%h/.local/share/workstation-pulse/bridge#$BRIDGE_DIR#g" \
      -e "s#%h/.config/workstation-pulse/bridge.env#$CONF#g" \
      "$HERE/wp-host-bridge.service" > "$UNIT_DIR/wp-host-bridge.service" \
    || die "could not install the unit"
  grep -q 'ExecStart=.*'"$BRIDGE_DIR"'/wp-host-bridge.py' "$UNIT_DIR/wp-host-bridge.service" \
    || die "installed unit does not start $BRIDGE_DIR/wp-host-bridge.py"
  log "installed $UNIT_DIR/wp-host-bridge.service (reads $CONF)"

  if [[ "$WITH_REFRESH" == 1 && "$have_incus" == 1 && -n "$CONTAINER" ]]; then
    sed -e "s#@BRIDGE_DIR@#$BRIDGE_DIR#" -e "s#@CONTAINER@#$CONTAINER#" \
        -e "s#@PROXY_PORT@#$PROXY_PORT#" -e "s#@CONF@#$CONF#" \
        "$HERE/wp-host-bridge-refresh.service" > "$UNIT_DIR/wp-host-bridge-refresh.service"
    sed -e "s#@INTERVAL@#2m#" "$HERE/wp-host-bridge-refresh.timer" \
        > "$UNIT_DIR/wp-host-bridge-refresh.timer"
    # The script carries the same @TOKENS@ as the unit: copying it verbatim left
    # BRIDGE_DIR literally "@BRIDGE_DIR@", so every path it derived was wrong and
    # the probe check reported a certificate failure that never happened.
    sed -e "s#@BRIDGE_DIR@#$BRIDGE_DIR#" -e "s#@CONTAINER@#$CONTAINER#" \
        -e "s#@PROXY_PORT@#$PROXY_PORT#" -e "s#@CONF@#$CONF#" \
        -e "s#@LAN_IP@#${LAN_ADDR:-}#" -e "s#@LISTEN_PORT@#$LISTEN_PORT#" \
        -e "s#@CA_FILE@#${CA_FILE:-}#" \
        "$HERE/wp-host-bridge-refresh.sh" > "$BRIDGE_DIR/wp-host-bridge-refresh.sh"
    chmod 0755 "$BRIDGE_DIR/wp-host-bridge-refresh.sh"
    log "installed the address-refresh timer (follows a container restart to a new IP)"
  elif [[ "$WITH_REFRESH" == 1 ]]; then
    log "no incus CLI here: skipping the refresh timer. Re-run this script if the"
    log "container's address changes, or install the bridge on the Incus host."
  fi

  systemctl --user daemon-reload
  # `enable --now` alone never re-reads bridge.env: on a re-run the unit is
  # already active, so the new upstream would be written and ignored. Restart
  # only when the config actually changed (or the unit is not running).
  if systemctl --user is-active --quiet wp-host-bridge; then
    if [[ $CONFIG_CHANGED -eq 1 ]]; then
      systemctl --user restart wp-host-bridge
      log "config changed: restarted wp-host-bridge (browser tabs will reconnect)"
    else
      log "wp-host-bridge already running; nothing to restart"
    fi
  else
    systemctl --user enable --now wp-host-bridge
  fi
  if [[ -f "$UNIT_DIR/wp-host-bridge-refresh.timer" ]]; then
    systemctl --user enable --now wp-host-bridge-refresh.timer
  fi
  loginctl enable-linger "${USER:-$(id -un)}" 2>/dev/null \
    && log "linger enabled: the bridge starts at boot, not just at login"
  MODE=systemd
else
  log ""
  log "no systemd user manager on this host; starting with nohup instead."
  log "for a durable service use a system unit (needs sudo) or run:"
  args=(python3 "$BRIDGE_DIR/wp-host-bridge.py" --listen "$LISTEN_HOST:$LISTEN_PORT"
        --upstream "$CONTAINER_IP:$PROXY_PORT"
        --status-file "$BASE/bridge-status.json")
  [[ -n "$ALLOW" ]] && args+=(--allow "$ALLOW")
  # shellcheck disable=SC2015  # the printed command is illustrative, not executed
  printf '  %q ' "${args[@]}"; printf '> %s/bridge.log 2>&1 &\n' "$BRIDGE_DIR"

  # A re-run is how the bridge is moved after a container address change, and
  # without this the old relay keeps holding the port: the new process dies on
  # EADDRINUSE while the summary still prints the new upstream. Only a process
  # this installer started is touched — pid file plus a cmdline check, never a
  # pattern kill.
  SKIP_START=0
  if [[ -f "$PIDFILE" ]]; then
    oldpid="$(cat "$PIDFILE" 2>/dev/null || true)"
    if [[ -n "$oldpid" ]] && kill -0 "$oldpid" 2>/dev/null \
       && tr '\0' ' ' < "/proc/$oldpid/cmdline" 2>/dev/null | grep -q "$BRIDGE_DIR/wp-host-bridge.py"; then
      if [[ $CONFIG_CHANGED -eq 0 ]]; then
        log "relay already running (pid $oldpid) with this config; leaving it up"
        MODE=nohup
        SKIP_START=1
      else
        kill "$oldpid" 2>/dev/null || true
        for _ in 1 2 3 4 5 6 7 8; do
          kill -0 "$oldpid" 2>/dev/null || break
          sleep 0.25
        done
        kill -0 "$oldpid" 2>/dev/null && kill -9 "$oldpid" 2>/dev/null
        log "stopped the previous nohup relay (pid $oldpid)"
      fi
    elif [[ -n "$oldpid" ]]; then
      rm -f "$PIDFILE"   # stale pid file for a process that is gone (or not ours)
    fi
  fi

  if [[ $SKIP_START -eq 0 ]]; then
    nohup "${args[@]}" >> "$BRIDGE_DIR/bridge.log" 2>&1 < /dev/null &
    echo $! > "$PIDFILE"
    MODE=nohup
  fi
fi

sleep 1
# Did it actually come up? Bind failures exit immediately, and a summary that
# says "bridge up" over a dead relay is how a deployment starts looking broken
# for an hour. The published port answering is the proof, for both modes.
# A wildcard bind is dialled through loopback, which is how the port is reachable.
case "$LISTEN_HOST" in ""|0.0.0.0|"::") dial_host=127.0.0.1 ;; *) dial_host="$LISTEN_HOST" ;; esac
BRIDGE_PORT_OK=0
for _ in 1 2 3 4 5 6 7 8; do
  if port_listening "$dial_host" "$LISTEN_PORT"; then BRIDGE_PORT_OK=1; break; fi
  sleep 0.5
done
if [[ $BRIDGE_PORT_OK -eq 0 ]]; then
  log ""
  log "the relay is NOT listening on $LISTEN_HOST:$LISTEN_PORT. If something else" >&2
  log "  holds that port, choose another with --listen-port; tail of the relay log:" >&2
  tail -5 "$BRIDGE_DIR/bridge.log" >&2 2>/dev/null || true
  die "bridge did not start; nothing verified. Re-run once the port is free."
fi
# Prove the published port answers *through the relay* before telling the user to
# paste it. Dialling the LAN address (not localhost) also exercises the
# no-SNI path a browser uses for an IP literal: if the proxy's certificate does
# not name that address, this is where it shows up.
if [[ -n "$LAN_ADDR" ]]; then
  log ""
  # --probe-ca makes the probe verify the name the way a browser does. Without it
  # the handshake is unverified, so a proxy serving a *different* name still
  # passes -- which is the exact failure the user would hit in the browser.
  log "self-check: https://$LAN_ADDR:$LISTEN_PORT via the relay"
  probe_args=(--probe "$LAN_ADDR:$LISTEN_PORT")
  [[ -n "$CA_FILE" ]] && probe_args+=(--probe-ca "$CA_FILE")
  if python3 "$BRIDGE_DIR/wp-host-bridge.py" "${probe_args[@]}"; then
    SELF_OK=1
  else
    SELF_OK=0
    log "  the relay is up but the browser path above does not work yet. Causes:" >&2
    log "    * the proxy has no certificate for $LAN_ADDR -- set WP_LAN_IP=$LAN_ADDR" >&2
    log "      in the proxy's environment (deploy/reverse-proxy/Caddyfile uses" >&2
    log "      {\$WP_LAN_IP} for the site address and default_sni) and reload it;" >&2
    if [[ -z "$CA_FILE" ]]; then
      log "    * no CA was given (--ca), so the certificate NAME was not checked." >&2
    fi
  fi
else
  log ""
  log "no LAN address detected on this host: pass --lan-ip <address> so the"
  log "printed origin matches the proxy certificate." >&2
  SELF_OK=0
fi

log ""
log "── bridge up ($MODE) ─────────────────────────────────────────────"
log "  LAN origin for Agent Canvas:"
log "    https://${LAN_ADDR:-<this-host-ip>}:$LISTEN_PORT   <- paste this"
log "  The proxy certificate must name that address (SAN IP:${LAN_ADDR:-<ip>});"
log "  Caddy issues it when WP_LAN_IP is set in its environment."
log "  relay: ${LAN_ADDR:-<lan>}:$LISTEN_PORT -> $CONTAINER_IP:$PROXY_PORT (TLS passthrough)"
log "  collector stays on 127.0.0.1:8090 — never published."
if [[ "${PROXY_OK:-1}" == "later" ]]; then
  log ""
  log "  NOT READY YET: the proxy does not serve ${LAN_ADDR:-<lan>}, so that URL"
  log "  fails the handshake until you set it there:"
  log "    incus config set ${CONTAINER:-<container>} environment.WP_LAN_IP=${LAN_ADDR:-<lan>}"
  log "    incus restart ${CONTAINER:-<container>}"
  log "  The refresh timer re-checks this every couple of minutes and logs the same"
  log "  instruction until it passes."
fi
log ""
log "  check it from a browser host:"
log "    python3 wp-bridge-check.py --origin https://${LAN_ADDR:-<this-host-ip>}:$LISTEN_PORT \\"
log "        --ca <caddy root.crt> --lan-ip <this-host-ip>"
log ""
log "  CA trust: the certificate is the proxy's own local CA. Browsers and"
log "  Python need it trusted, e.g.:"
log "    update-ca-certificates   (system)   or   NODE_EXTRA_CA_CERTS / --cacert"
log "    Firefox: Settings ▸ Privacy ▸ Certificates ▸ Authorities ▸ Import"
log ""
log "  firewall: allow inbound tcp $LISTEN_PORT from your LAN, e.g."
log "    incus network forward/firewall or nft add rule inet filter input \\"
log "      iifname <lan> tcp dport $LISTEN_PORT accept"
log "────────────────────────────────────────────────────────────────────────"
