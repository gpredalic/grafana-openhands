"""Runtime configuration for the Workstation Pulse backend."""
from __future__ import annotations

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.environ.get("WP_DATA_DIR", BASE_DIR / "data"))
DB_PATH = Path(os.environ.get("WP_DB_PATH", DATA_DIR / "workstation-pulse.db"))

PORT = int(os.environ.get("WP_PORT", "8090"))
# Loopback only: the collector is unauthenticated, so a browser reaches it through
# the reverse proxy (deploy/reverse-proxy/) which terminates TLS. Set WP_HOST only
# when you deliberately expose it on an interface (e.g. inside a container network).
HOST = os.environ.get("WP_HOST", "127.0.0.1")

# Host agents must present the per-node bearer token configured in the UI
# ("+ Add Node / BMC" -> Rotate token). When a node has no token yet, its agent
# endpoints are refused rather than trusted, so an unknown host cannot inject
# telemetry or read BMC credentials out of /api/agent/config.
REQUIRE_NODE_TOKEN = os.environ.get("WP_REQUIRE_NODE_TOKEN", "1") == "1"

# Scheme used when the collector *polls* a host agent across the LAN. The bearer
# token rides on that request, so keep it http only on a trusted network.
AGENT_SCHEME = os.environ.get("WP_AGENT_SCHEME", "http")

# Telemetry cadence / retention (ring buffers live in memory, not SQLite).
TICK_SECONDS = float(os.environ.get("WP_TICK_SECONDS", "1.5"))
HISTORY_SECONDS = int(os.environ.get("WP_HISTORY_SECONDS", "1800"))  # full rate
RING_MAXLEN = int(HISTORY_SECONDS / TICK_SECONDS)

# Long ranges are served from a second, coarser ring rather than by growing the
# full-rate one: 24h at 1.5s would be 57600 points per series. Grafana/Prometheus
# solve this with downsampling, so the coarse ring keeps one mean per step and
# queries fall back to it once the window exceeds HISTORY_SECONDS.
BACKFILL_SECONDS = int(os.environ.get("WP_BACKFILL_SECONDS", "86400"))  # 24h
COARSE_STEP_SECONDS = float(os.environ.get("WP_COARSE_STEP_SECONDS", "15"))
COARSE_MAXLEN = max(2, int(BACKFILL_SECONDS / COARSE_STEP_SECONDS))

# Subprocess budget: a slow hardware probe must never wedge the 1.5s loop.
CMD_TIMEOUT = float(os.environ.get("WP_CMD_TIMEOUT", "3.5"))
BMC_CMD_TIMEOUT = float(os.environ.get("WP_BMC_CMD_TIMEOUT", "6.0"))
# An unreachable BMC costs a full connect timeout per attempt, and ipmitool
# retries a dead LAN three times before giving up. Measured here: one dead BMC
# made every tick ~3s, so the 1.5s refresh the UI advertises was never true.
# After a failed probe the collector waits this long before spending another
# full timeout; a cheap TCP probe each tick lets it resume the moment the BMC
# answers, so the back-off never hides a BMC that came back.
BMC_RETRY_SECONDS = float(os.environ.get("WP_BMC_RETRY_SECONDS", "20"))
BMC_RETRY_MAX_SECONDS = float(os.environ.get("WP_BMC_RETRY_MAX_SECONDS", "300"))
BMC_PROBE_SECONDS = float(os.environ.get("WP_BMC_PROBE_SECONDS", "0.35"))
BMC_CONNECT_TIMEOUT = float(os.environ.get("WP_BMC_CONNECT_TIMEOUT", "1.5"))
# The same reasoning for polled agents: a sub-node whose host-agent is down adds
# a full connect timeout to every refresh. Back off after a failure and confirm
# reachability with a cheap TCP probe, so a host-agent that comes back is
# picked up on the next tick instead of after a minute.
AGENT_POLL_TIMEOUT = float(os.environ.get("WP_AGENT_POLL_TIMEOUT", "2.5"))
AGENT_POLL_CONNECT_TIMEOUT = float(os.environ.get("WP_AGENT_POLL_CONNECT_TIMEOUT", "1.2"))
AGENT_RETRY_SECONDS = float(os.environ.get("WP_AGENT_RETRY_SECONDS", "20"))
AGENT_RETRY_MAX_SECONDS = float(os.environ.get("WP_AGENT_RETRY_MAX_SECONDS", "300"))
AGENT_PROBE_SECONDS = float(os.environ.get("WP_AGENT_PROBE_SECONDS", "0.3"))

# ssh-mode nodes run the collectors' command lines through an `ssh` client. A
# dead SSH host must not silently fall back to this machine's psutil/hwmon data
# and render it as the remote host's hardware, so the scheduler preflights TCP
# reachability for the ssh port and reports the node unreachable instead.
SSH_PROBE_SECONDS = float(os.environ.get("WP_SSH_PROBE_SECONDS", "0.5"))
SSH_RETRY_SECONDS = float(os.environ.get("WP_SSH_RETRY_SECONDS", "20"))
SSH_RETRY_MAX_SECONDS = float(os.environ.get("WP_SSH_RETRY_MAX_SECONDS", "300"))

# ping-mode nodes answer one question: is this address up, and how long did it
# take to answer. The probe is a TCP connect by default (see
# app/collectors/reachability.py for why unprivileged ICMP is usually not
# available), so it gets its own budget: small enough that a black-holed address
# cannot stretch the 1.5s tick, with the same doubling back-off the BMC and
# agent paths use so a permanently dead host drifts to a few probes a minute.
PING_PROBE_SECONDS = float(os.environ.get("WP_PING_PROBE_SECONDS", "0.35"))
PING_RETRY_SECONDS = float(os.environ.get("WP_PING_RETRY_SECONDS", "20"))
PING_RETRY_MAX_SECONDS = float(os.environ.get("WP_PING_RETRY_MAX_SECONDS", "300"))
# Port dialed when a ping node names no port. 80 is the common "this box serves
# something" choice; the modal lets the operator set the real one (BMC 443,
# ssh 22, agent 8091).
PING_DEFAULT_PORT = int(os.environ.get("WP_PING_DEFAULT_PORT", "80"))

# snmp-mode nodes: read-only MIB polling of a device that runs no agent. UDP
# gives no refusal when a device is silent — the only signal is a timeout — so
# each request carries a short one (no retries: the net-snmp default of 5 tries
# × 1 s is 5 s, which alone would break the 1.5s tick), and the whole poll
# carries a deadline. A silent device backs off exactly like a dead BMC does.
SNMP_PORT = int(os.environ.get("WP_SNMP_PORT", "161"))
SNMP_TIMEOUT_SECONDS = float(os.environ.get("WP_SNMP_TIMEOUT_SECONDS", "0.8"))
SNMP_POLL_BUDGET_SECONDS = float(os.environ.get("WP_SNMP_POLL_BUDGET_SECONDS", "1.1"))
SNMP_RETRY_SECONDS = float(os.environ.get("WP_SNMP_RETRY_SECONDS", "20"))
SNMP_RETRY_MAX_SECONDS = float(os.environ.get("WP_SNMP_RETRY_MAX_SECONDS", "300"))
# Rows fetched per table column. An unbounded walk of a 200-port switch owns the
# tick, so the OID set is bounded and the cap is stated in the payload.
SNMP_MAX_ROWS = int(os.environ.get("WP_SNMP_MAX_ROWS", "60"))
SNMP_BULK_REPETITIONS = int(os.environ.get("WP_SNMP_BULK_REPETITIONS", "20"))

# A tick that finishes later than its deadline pushes the next refresh out, so
# the interval a client actually experiences exceeds the target cadence. The
# deadline counter tolerates this much scheduling drift before calling it a
# missed tick: measured healthy cadence is 1.500s median / 1.839s max, so the
# default keeps a healthy fleet at zero while still catching real stalls.
TICK_DRIFT_SECONDS = float(os.environ.get("WP_TICK_DRIFT_SECONDS", "0.5"))

# A collection that overruns the tick interval is skipped rather than queued, so
# a perfectly healthy node can legitimately go a few ticks without a new
# snapshot. The offline horizon therefore has to exceed the whole collection
# budget, not just one tick, or the dashboard cries wolf on slow BMC links.
COLLECT_TIMEOUT = float(os.environ.get("WP_COLLECT_TIMEOUT", "25"))
OFFLINE_WARN_SECONDS = float(os.environ.get("WP_OFFLINE_WARN_SECONDS", "45"))
OFFLINE_CRIT_SECONDS = float(os.environ.get("WP_OFFLINE_CRIT_SECONDS", "180"))
AGENT_PUSH_TTL = float(os.environ.get("WP_AGENT_PUSH_TTL", "15"))

# Built frontend served by FastAPI in production mode.
FRONTEND_DIST = Path(os.environ.get("WP_FRONTEND_DIST", BASE_DIR.parent / "frontend" / "dist"))

# --------------------------------------------------------------------------- #
# Zero-config network auto-discovery (app/discovery.py)
# --------------------------------------------------------------------------- #
# The collector advertises itself over mDNS (_telemetry-bridge._tcp.local) and a
# UDP beacon so host agents and the host bridge find it with no static IP/port/
# hostname. The enrollment secret is shared with every peer; when it is unset the
# cryptographic layers cannot authenticate and only the non-authenticated layers
# (mDNS target, Incus bridge, DNS SRV) are used.
DISCOVERY_ENABLED = os.environ.get("WP_DISCOVERY_ENABLED", "1") == "1"
DISCOVERY_SECRET = os.environ.get("WP_DISCOVERY_SECRET", "")
DISCOVERY_PORT = int(os.environ.get("WP_DISCOVERY_PORT", "8543"))
DISCOVERY_NODE_ID = os.environ.get("WP_DISCOVERY_NODE_ID", "")
DISCOVERY_BEACON_PORT = int(os.environ.get("WP_DISCOVERY_BEACON_PORT", "4370"))

# Where the collector itself is reachable from. A browser on another machine can
# only reach us when HOST is non-loopback, and then so can anyone else on that
# network: an admin token becomes mandatory, otherwise any host could mint node
# tokens, inject telemetry or read BMC settings.
IS_PUBLIC = HOST not in ("127.0.0.1", "localhost", "::1")
ADMIN_TOKEN = os.environ.get("WP_ADMIN_TOKEN", "")

# The stdlib host agent, so the dashboard can hand a monitored host a single
# copy-pasteable command instead of asking someone to copy a file by hand.
AGENT_SOURCE = BASE_DIR.parent / "backend" / "agent" / "host-agent.py"

# Alert thresholds. These are display/classification configuration, not
# telemetry, and they live in exactly one place: the collector evaluates them
# (app/alerts.py) and publishes them to the UI, so a card colour and an alert
# row can never disagree. lm-sensors per-sensor high/critical limits override
# the thermal pair when the hardware reports them.
THERMAL_WARN_C = float(os.environ.get("WP_THERMAL_WARN_C", "70.0"))
THERMAL_CRIT_C = float(os.environ.get("WP_THERMAL_CRIT_C", "88.0"))

THRESHOLDS = {
    "thermal_warn": THERMAL_WARN_C,
    "thermal_crit": THERMAL_CRIT_C,
    "vram_warn": float(os.environ.get("WP_VRAM_WARN_PCT", "85.0")),
    "vram_crit": float(os.environ.get("WP_VRAM_CRIT_PCT", "97.0")),
    "util_warn": float(os.environ.get("WP_UTIL_WARN_PCT", "90.0")),
    "util_crit": float(os.environ.get("WP_UTIL_CRIT_PCT", "99.5")),
    "power_warn": float(os.environ.get("WP_POWER_WARN_W", "300.0")),
    "power_crit": float(os.environ.get("WP_POWER_CRIT_W", "400.0")),
    "mem_warn": float(os.environ.get("WP_MEM_WARN_PCT", "80.0")),
    "mem_crit": float(os.environ.get("WP_MEM_CRIT_PCT", "93.0")),
    "swap_warn": float(os.environ.get("WP_SWAP_WARN_PCT", "40.0")),
    "swap_crit": float(os.environ.get("WP_SWAP_CRIT_PCT", "80.0")),
    # load is normalised per logical core, so 1.0 means "fully loaded"
    "load_warn": float(os.environ.get("WP_LOAD_WARN", "0.85")),
    "load_crit": float(os.environ.get("WP_LOAD_CRIT", "1.25")),
    "disk_warn": float(os.environ.get("WP_DISK_WARN_PCT", "80.0")),
    "disk_crit": float(os.environ.get("WP_DISK_CRIT_PCT", "90.0")),
    "fan_crit_low_rpm": float(os.environ.get("WP_FAN_CRIT_LOW_RPM", "400.0")),
    "uptime_warn_low": float(os.environ.get("WP_UPTIME_WARN_S", "600.0")),
}


def mkdirs() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
