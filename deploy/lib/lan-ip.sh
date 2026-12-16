#!/usr/bin/env bash
# Shared LAN-address detection for the Workstation Pulse installers.
#
#   source deploy/lib/lan-ip.sh
#   lan="$(wp_lan_ip)"
#
# Why this is one function instead of an inline `hostname -I | awk '{print $1}'`:
# the address it returns ends up in the *certificate* (Caddy mints
# `IP Address:<lan>` for the {$WP_LAN_IP} site) and in the origin the user pastes
# into Agent Canvas. Those two strings have to match, or the browser rejects the
# handshake with a name mismatch the UI can only report as "network error".
# `hostname -I` returns every address on the box in arbitrary order, so a naive
# first-of picks the docker bridge (172.17.0.1) on a host that also has a real
# LAN address.
#
# Precedence, highest first:
#   1. $WP_LAN_IP          explicit operator override, trusted as-is
#   2. 10/8, then 192.168/16
#   3. 172.16/12, except 172.17/16 while other candidates exist
#   4. whatever is left
# 172.17.0.0/16 is the docker bridge and other 172.16/12 ranges are usually an
# Incus/VM bridge: they are how a container reaches the host, not where a LAN
# browser connects from, so they are ranked last. When they *are* the only
# address (a container that is itself fronted by a bridge), they are still
# returned rather than failing -- that is the real answer in that topology.
#
# The chosen address is printed by callers, never assumed: `--lan-ip` overrides
# it, because no amount of local inspection can know what a given firewall
# actually permits.

wp_lan_ip() {
  if [[ -n "${WP_LAN_IP:-}" ]]; then
    printf '%s' "$WP_LAN_IP"
    return 0
  fi

  local addrs=() addr
  if command -v ip >/dev/null 2>&1; then
    while read -r addr; do
      [[ -n "$addr" ]] && addrs+=("$addr")
    done < <(ip -4 -o addr show scope global 2>/dev/null |
               awk '{print $4}' | cut -d/ -f1)
  fi
  if [[ ${#addrs[@]} -eq 0 ]]; then
    while read -r addr; do
      [[ -n "$addr" ]] && addrs+=("$addr")
    done < <(hostname -I 2>/dev/null | tr ' ' '\n')
  fi
  [[ ${#addrs[@]} -gt 0 ]] || return 1

  local candidate
  for candidate in "${addrs[@]}"; do
    [[ "$candidate" == 10.* ]] && { printf '%s' "$candidate"; return 0; }
  done
  for candidate in "${addrs[@]}"; do
    [[ "$candidate" == 192.168.* ]] && { printf '%s' "$candidate"; return 0; }
  done
  for candidate in "${addrs[@]}"; do
    [[ "$candidate" == 172.* && "$candidate" != 172.17.* ]] &&
      { printf '%s' "$candidate"; return 0; }
  done
  printf '%s' "${addrs[0]}"
}

# Every global IPv4 on this machine, for messages that list the alternatives.
wp_all_ips() {
  if command -v ip >/dev/null 2>&1; then
    ip -4 -o addr show scope global 2>/dev/null | awk '{print $4}' | cut -d/ -f1
  else
    hostname -I 2>/dev/null | tr ' ' '\n'
  fi
}
