#!/usr/bin/env bash
# Keep the bridge pointed at the collector container, and keep the certificate
# that container serves valid for the address browsers actually dial.
#
# Runs as a systemd timer. Only acts when something actually changed, so an
# ordinary tick costs nothing and never drops a live stream.
#
# The second half matters because passthrough leaves SNI untouched: a browser
# pasting an IP-literal origin sends no SNI (RFC 6066), and the proxy then needs
# WP_LAN_IP in its environment to know which certificate to serve. A container
# restart can change the bridge address without changing that name, so the two
# are checked together.
#
# @BRIDGE_DIR@, @CONTAINER@, @PROXY_PORT@, @CONF@ and @LAN_IP@ are substituted by
# install-host-bridge.sh. @LAN_IP@ is empty when no LAN address was detected, in
# which case the certificate check is skipped rather than guessed.
set -uo pipefail

BRIDGE_DIR="@BRIDGE_DIR@"
CONTAINER="@CONTAINER@"
PROXY_PORT="@PROXY_PORT@"
LAN_IP="@LAN_IP@"        # empty = nothing to reconcile; do not invent one
LISTEN_PORT="@LISTEN_PORT@"
CA_FILE="@CA_FILE@"      # proxy root CA; empty = the certificate check is skipped
# Rendered by the installer, like every other token here: a hardcoded $HOME path
# would silently disagree with a bridge.env the installer wrote elsewhere.
CONF="@CONF@"
STATE="$BRIDGE_DIR/refresh-state"

log() { printf '%s\n' "$*"; }

current_from_conf() {
  [[ -f "$CONF" ]] || return 1
  . "$CONF"
  printf '%s' "${WP_BRIDGE_UPSTREAM:-}"
}

container_ips() {
  # `incus list <name> -c 4 --format=csv` renders the IPV4 column as
  # "<address> (<network name>)" per address, joined inside one quoted CSV cell.
  # There is no "static:"/"dynamic:" marker in that output, so anything grepping
  # for one silently never matches and falls back to "first address printed".
  local csv
  command -v incus >/dev/null 2>&1 || return 1
  csv="$(incus list "$CONTAINER" -c 4 --format=csv 2>/dev/null)" || return 1
  [[ -n "$csv" ]] || return 1
  printf '%s' "$csv" | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}'
}

resolve_container_ip() {
  # Prefer an address this host can route to: a container on two networks would
  # otherwise be pinned to whichever one incus printed first.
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

probe_reachable() {
  python3 - "$1" "$PROXY_PORT" <<'PY'
import socket, sys
try:
    s = socket.create_connection((sys.argv[1], int(sys.argv[2])), 2)
except OSError as exc:
    # refused/reset still means the address is routed, just not serving
    sys.exit(0 if getattr(exc, "errno", None) in (111, 104) else 1)
s.close()
PY
}

state() { [[ -f "$STATE" ]] && cat "$STATE"; }
save_state() { printf '%s\n' "$1" > "$STATE"; }

refresh_upstream() {
  local ip want have tmp
  ip="$(resolve_container_ip || true)"
  if [[ -z "$ip" ]]; then
    # Container deleted, or Incus is unreachable from here. Leave the bridge
    # pointed at the last known address: if the container comes back with the
    # same address, the existing config is already correct, and silently dropping
    # the listener would be worse than a dead upstream.
    if [[ "$(state)" == "down" ]]; then
      log "still cannot resolve container $CONTAINER"
    else
      log "cannot resolve container $CONTAINER right now; keeping the current upstream"
      save_state "down"
    fi
    return
  fi

  want="$ip:$PROXY_PORT"
  have="$(current_from_conf || true)"
  if [[ "$have" == "$want" ]]; then
    save_state "$want"
    return
  fi

  umask 077
  tmp="$CONF.tmp.$$"
  {
    while IFS= read -r line; do
      [[ "$line" == WP_BRIDGE_UPSTREAM=* ]] && continue
      printf '%s\n' "$line"
    done < "$CONF"
    printf 'WP_BRIDGE_UPSTREAM=%s\n' "$want"
  } > "$tmp" && mv "$tmp" "$CONF"

  log "upstream changed: ${have:-none} -> $want"
  systemctl --user restart wp-host-bridge
  save_state "$want"
}

# The certificate check runs on every tick, not only when the upstream moved: a
# container can keep a static address and still lose/never gain the right SAN.
refresh_upstream

# ---- does the published origin still carry a usable certificate? -----------
# A browser dialling an IP literal sends no SNI, so the proxy can only serve a
# certificate if WP_LAN_IP is in its environment (see deploy/reverse-proxy/Caddyfile).
# Ask the published port *through the relay* -- that is the path a browser uses --
# and verify the answer against the proxy CA. Without --probe-ca the probe cannot
# report SANs at all (getpeercert() is empty for an unverified handshake), so a
# missing CA means "cannot check", not "fine".
if [[ -n "$LAN_IP" && -n "$LISTEN_PORT" && -n "$CA_FILE" && -n "$BRIDGE_DIR" ]]; then
  if ! python3 "$BRIDGE_DIR/wp-host-bridge.py" --probe "$LAN_IP:$LISTEN_PORT" \
        --probe-ca "$CA_FILE" >/dev/null 2>&1; then
    detail="$(python3 "$BRIDGE_DIR/wp-host-bridge.py" --probe "$LAN_IP:$LISTEN_PORT" \
                --probe-ca "$CA_FILE" 2>&1 | grep -E "verified|tls" | head -2 | tr '\n' ' ')"
    log "published origin https://$LAN_IP:$LISTEN_PORT is not serving a valid certificate: $detail"
    log "  the proxy needs WP_LAN_IP=$LAN_IP in its environment; for an Incus container:"
    log "    incus config set $CONTAINER environment.WP_LAN_IP=$LAN_IP && incus restart $CONTAINER"
    log "  (not done from here: a container restart drops live telemetry)"
  fi
fi
exit 0
