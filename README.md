# Workstation Pulse

Real-time **Workstation & Infrastructure Observability** for `my-workstation`
and any number of additional hosts — a custom Grafana-style dashboard built as a
Neumorphic / editorial-minimalist **bento grid**, with every number streamed live
over a WebSocket at **1.5 s** cadence.

There is **no mock data anywhere**. A collector that cannot run on a host reports
the exact command it tried and why it failed; the UI shows that as a tool gap
instead of inventing a plausible-looking number.

```
┌────────────────────────────┐   /ws/telemetry (1.5 s ticks + 30 min ring buffer)
│  React + Vite + Tailwind   │◄──────────────────────────┐
│  Framer Motion · Lucide    │                           │
│  neumorphic bento grid     │      FastAPI :8090 ───────┤
└────────────────────────────┘      collectors + SQLite  │
                                      │  │  │  │  │  │   │
                        psutil /proc  │  │  │  │  │  └───┼── host-agent.py
                        sensors -j    │  │  │  │  └──────┼── (on any remote box)
                        nvidia-smi    │  │  │  └─────────┼── incus list/query
                        ipmitool      │  │  └────────────┼── systemctl / journalctl
                        zpool / zfs   │  └───────────────┼── zpool status -x
                                     └──────────────────┘
```

---

## 1. Run it

```bash
cd workstation-pulse
./run.sh              # install deps → build UI → serve everything on :8090
```

Open **http://localhost:8090**. The dashboard is served by FastAPI itself, so the
API, the WebSocket and the UI are all same-origin on one port.

Other modes:

| command | what it does |
| --- | --- |
| `./run.sh dev` | FastAPI on `:8090` **and** Vite HMR on `:5273` (proxies `/api` + `/ws`) |
| `./run.sh build` | build the frontend only |
| `./run.sh agent [node-id]` | run the telemetry collector agent on *this* machine |
| `./run.sh test` | backend unit tests + Canvas App tests |
| `./run.sh stop` | stop the backend/agent this script started |

Environment overrides: `WP_PORT`, `WP_HOST`, `WP_TICK_SECONDS` (1.5),
`WP_HISTORY_SECONDS` (1800 = 30 min ring buffer), `WP_DB_PATH`, `WP_CMD_TIMEOUT`.

Requirements: Python ≥ 3.12, Node ≥ 20. Hardware tooling is optional — see §4.

---

## 2. What you get

| Bento card | live source | shows |
| --- | --- | --- |
| **System & Host Overview** | `psutil`, `/proc`, `zpool list -H`, `zfs list`, `/sys/class/nvme` | hostname, kernel, uptime, per-core load bars, RAM/swap, ZFS pool health + ARC, NVMe model/serial/capacity, mounts |
| **Component & GPU Thermals** | `sensors -j` → kernel `hwmon` fallback | CPU package, motherboard, VRM, NVMe junction temps with per-sensor sparklines and thresholds |
| **GPU Farm Thermals & Utilisation** | `nvidia-smi --query-gpu=…` → NVML → `/proc/driver/nvidia` | per-GPU temp, VRAM bar, wattage, fan, clocks, PCIe link + three sparklines each |
| **BMC / IPMI Hardware Health** | `ipmitool sensor`/`sdr elist`, `chassis status`, Redfish `Thermal`/`Power`/`Systems` | fan rails in RPM, inlet/exhaust/VRM temps, PSU wattage, chassis health badge |
| **Incus Containers & VMs** | `incus list -f json`, `…/state`, `snapshot list`, `incus info` | status pills, IPv4/IPv6, live memory footprint + trend, CPU seconds, snapshot counts, **Start / Restart / Stop / Snap** buttons |
| **Systemd Services & Live Logs** | `systemctl list-units --output=json`, `systemctl show`, `journalctl -u … -n N` | pinned units first, active/sub-state, memory, PID, restarts; click ⌥ to open the log drawer |
| **Collector pipeline** | the snapshot envelope itself | status + `source` + message per section, so gaps are explicit |
| **Fleet** | every registered node | side-by-side health, series counts, click to switch node |

Scroll behaviour: cards elevate/scale/reveal with Framer Motion `whileInView`, the
header condenses and a progress rail tracks `useScroll`, and
`@supports (animation-timeline: view())` gives a native CSS scroll-timeline reveal
where available. `prefers-reduced-motion` disables all of it.

Typography is **Nunito 700/800** everywhere (labels, headings, KPI readouts) with
`tabular-nums` so live digits do not jitter. Light and Dark are both fully
neumorphic — dual-direction soft shadows for raised cards, inset shadows for
gauges, tracks and wells.

---

## 3. Point it at `my-workstation`

`my-workstation` is the seeded default node and is collected **in-process**
when the backend runs on that machine. If the backend runs elsewhere (e.g. inside
an Incus container such as `<container-name>`), ship the single-file agent to the
host and it feeds the same six sections:

```bash
# 1. copy the agent (no venv needed; psutil optional)
scp backend/agent/host-agent.py my-workstation:/opt/workstation-pulse/

# 2. one-shot sanity check on the host
python3 /opt/workstation-pulse/host-agent.py --once

# 3. run it as a service
sudo cp deploy/workstation-pulse-agent.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now workstation-pulse-agent
journalctl -u workstation-pulse-agent -f
```

The unit starts the agent with
`--node-id my-workstation --server http://<dashboard-host>:8090 --port 8091`.
Pick whichever direction your network allows:

* **push** (`mode = agent_push`) — the agent POSTs `/api/agent/push` every 1.5 s.
* **poll** (`mode = agent_poll`, the default for seeded nodes) — the dashboard GETs
  `http://<host>:8091/telemetry.json`. Nothing needs to be reachable *from* the
  monitored box, and the agent still serves `/health` and `/sections` for curl.

For a node reached over the network rather than loopback, use the TLS proxy in §5
and keep the node token mandatory.

Either way the seeded example nodes (`ai-dev`, `vibe-workspace`) show real host
hardware, GPU, Incus and BMC data once their agents run. If a poll fails but a
push is fresh, the fresh push wins; if both fail the node is marked `STALE` with
its last good values rather than going blank.

**What the seeded registry actually reports depends on where you run the
collector.** Inside this sandbox it collects itself, so the default node answers
with the container's identity (`hostname <container-id>`, 48 cores, no GPUs, no
ZFS pool, `bmc: error`, `incus: unavailable`) and the example nodes
(`ai-dev`/`vibe-workspace`) render `unavailable` on every section, because their
seed addresses (`192.168.1.100`/`192.168.1.1`) are not routable from here. Those
are truthful states, not missing features — each section carries the failing
command and its error text. To see real `my-workstation` hardware, run the
collector *on* that machine (mode `local`), or run the agent there in
`agent_push` mode pointed at your collector.

Pin the agent with a shared secret: **+ Add Node / BMC → host-agent → Rotate token**,
then pass it as `WP_NODE_TOKEN=<value>` in the environment — never as `--token`,
because argv is world-readable through `/proc/<pid>/cmdline`. BMC credentials saved in the UI are handed to the
agent automatically via `/api/agent/config` (and can be cleared from the UI too).

### Adding nodes from the UI

**+ Add Node / BMC** covers name/address, collection mode (local / SSH /
agent-poll / agent-push), SSH user+port, agent port and token, and the BMC block:
`bmc_host`, `bmc_user`, `bmc_password`, `ipmitool -I` interface, plus an optional
Redfish base URL with its own credentials. Secrets are write-only through the API
(`bmc_password` is never echoed back — only a `*_set` flag), and everything is
persisted in SQLite. Because they never round-trip, an empty or omitted secret on
`PUT /api/nodes/{id}` means *keep the stored value*; send an explicit `null` (the
modal's **clear stored value** button) to drop one. That matters when a BMC
password rotates or a node is decommissioned — otherwise a stale credential keeps
being handed to the agent.

Pre-seeded registry (example nodes — generic names and addresses, not real hosts):

| node | host | mode |
| --- | --- | --- |
| `my-workstation` | local | `local` (default node) |
| `ai-dev` | `192.168.1.100` (example) | `agent_poll` |
| `vibe-workspace` | `192.168.1.1` (example) | `agent_poll` |

---

## 4. Tooling and honest fallbacks

The backend never shells out to a tool it cannot find; each collector records what
it attempted. Expected gaps on a stripped container:

| need | command | fallback if missing |
| --- | --- | --- |
| CPU / RAM / disks / procs | `psutil` | `/proc/stat`, `/proc/meminfo`, `/proc/driver` |
| ZFS health | `zpool`, `zfs` | `/proc/spl/kstat/zfs` (state, iostats, arcstats) |
| thermals | `sensors -j` (lm-sensors) | `/sys/class/hwmon`, `/sys/class/thermal` |
| GPU counters | `nvidia-smi` | `pynvml`/NVML → `/proc/driver/nvidia` (identity only, flagged) |
| BMC | `ipmitool` | Redfish over HTTPS; unconfigured → explicit "add a BMC" message |
| containers/VMs | `incus` | explicit "incus CLI not installed on this host" |
| services | `systemctl` | live process table + cgroup-derived unit names |

For the richest view on `my-workstation` install `lm-sensors`, keep
`nvidia-smi` on `PATH`, make sure `incus` is reachable, and add the real BMC
address so `ipmitool -I lanplus` can reach it.
* **A dead sub-node slows every card, not just its own.** `agent_poll` fetches have their own
  timeout and now run concurrently, so a tick costs about the slowest fetch rather than the sum
  of all of them. It is still not free: each unreachable host raises the floor (4 unreachable
  hosts ≈ a 4.5s tick even though the target is 1.5s). `/api/health` reports the measured
  `tick_duration_seconds` and a running `tick_overruns` count, so check those before assuming
  the stream is broken. Either disable the host in the modal or point it at a live agent.

---

## 5. Serving it across the network (TLS reverse proxy)

The collector binds **`127.0.0.1:8090` only** — it has no login of its own and it
stores BMC credentials, so it is never exposed. To reach the dashboard from another
machine (or from Agent Canvas, whose page is HTTPS and therefore *cannot* load an
`http://` origin at all), put a TLS proxy in front on **`https://<host>:8443`**.
Caddy is the supported path and handles the boring parts itself: a local CA when the
name is not public, ACME when it is, HTTP/2 + HTTP/3, and the WebSocket upgrade for
`/ws/telemetry`.

```bash
cd workstation-pulse
sudo ./deploy/install.sh                  # Caddy + collector + agent units
journalctl -u workstation-pulse -u caddy -f
```

That one command copies the tree to `/opt/workstation-pulse`, builds an isolated
Python venv at `/opt/workstation-pulse/venv` and installs the collector's
dependencies into it (see *Python environment* below), writes
`/etc/workstation-pulse/env` (mode 0600), installs both systemd units,
installs Caddy if missing, drops the Caddyfile at
`/etc/caddy/workstation-pulse.caddyfile` (imported from `/etc/caddy/Caddyfile`, so an
existing config is untouched), runs `caddy validate`, enables + reloads the `caddy`
unit, exports the local CA, and finally self-checks the loop. Options:

| flag | effect |
| --- | --- |
| `--nginx` | nginx front door instead of Caddy |
| `--caddy` | explicit default |
| `--proxy-port 9443` | public TLS port (default `8443`) |
| `--collector-port 8091` | collector port (default `8090`) |
| `--prefix DIR` | install tree (default `/opt/workstation-pulse`) |
| `--agent-only` | just the telemetry agent unit on this host |
| `--no-venv` | use the system interpreter instead of `$PREFIX/venv` |

### Python environment (PEP 668)

Ubuntu 24.04 and Debian 12 mark the distro python `EXTERNALLY-MANAGED`, so a bare
`pip install` — *including* `pip install --user` — is refused with
`error: externally-managed-environment`. Both installers and `run.sh` therefore put
the collector's dependencies in a venv and point the unit's `ExecStart` at that
interpreter; `run.sh` builds `.venv` in the checkout only when its interpreter is
gated and missing packages. `--no-venv` opts out and only works where that gate is
absent. Nothing is ever written outside the venv, and `--break-system-packages` is
deliberately unused — it lets pip overwrite files apt owns on a machine running
Incus.

Two consequences worth knowing:

* the venv is created with `--system-site-packages`, so on a host that already has
  fastapi/uvicorn/etc pip treats them as satisfied and the venv stays small (which
  keeps an offline install working). Set `WP_VENV_ISOLATED=1` for a hermetic venv
  that carries its own copy of every requirement, if you want version pinning
  rather than reuse;
* **`host-agent.py` is stdlib-only and never needs any of this.** A monitored
  machine runs it with its stock `python3` — no venv, no pip, no package access.

Package install is distro-aware (`apt-get` / `dnf` / `yum` / `apk`). If none of them
has `caddy`, install it yourself and re-run — either the distro repo or a pinned
static binary:

```bash
curl -fsSL -o /tmp/caddy.tgz \
  https://github.com/caddyserver/caddy/releases/download/v2.9.1/caddy_2.9.1_linux_amd64.tar.gz
sha256sum /tmp/caddy.tgz   # compare with checksums.txt published next to that release
sudo mkdir -p /usr/local/bin && sudo tar -xzf /tmp/caddy.tgz -C /usr/local/bin caddy
```

Prefer not to run a second daemon? `WP_TLS=1 ./run.sh` gives the collector itself a
self-signed certificate on `:8090` — one process, one port, no proxy, and the CA hint
it prints is the same one you would distribute from Caddy.

### Rootless install — no sudo, nothing outside `$HOME`

`install.sh` needs root because it writes `/etc`, `/var/lib`, `/opt` and a system
unit. If you do not have root (a shared workstation, a container, a cluster node you
merely have an account on), use the user-mode pair instead:

```bash
cd workstation-pulse
./run.sh build                          # frontend/dist is required by both installers
./deploy/install-user.sh                # collector + TLS proxy, as your ordinary user
./deploy/stack-user.sh status           # and: start | stop | restart | logs [collector|proxy|agent]
```

| flag | effect |
| --- | --- |
| `--proxy-port 9443` | TLS listener (default `8443`; must be ≥ 1024) |
| `--collector-port 8190` | collector port (default `8090`); rewrites the proxy upstream too |
| `--caddy /path/to/caddy` | Caddy binary outside the usual search order |
| `--no-proxy` | collector only; serve https yourself with `WP_TLS=1 ./run.sh` |
| `--agent-only` | just the push agent on a sub-node |
| `--with-agent <node>` | collector here *and* this host's agent |
| `--no-venv` | use the system interpreter instead of `~/.local/share/workstation-pulse/venv` (fails on a PEP 668 host) |

Everything lands under the user's XDG dirs — `~/.config/workstation-pulse` (Caddyfile,
`env`, `stack.env`), `~/.local/share/workstation-pulse` (code, `venv/` with the
collector's Python environment, SQLite DB with BMC passwords and node tokens, Caddy
state + local CA, exported `ca/workstation-pulse-ca.crt`),
`~/.local/state/workstation-pulse` (logs, pid files). The installer refuses to run as
root, refuses ports below 1024, and prints the exact browser-trust command for the CA it
minted.

**Two runtimes, same paths.** If a systemd *user* manager exists, the installer writes
units to `~/.config/systemd/user/` (`workstation-pulse.service`,
`workstation-pulse-proxy.service`, `workstation-pulse-agent@.service`, all
`WantedBy=default.target`), enables them with `systemctl --user`, and runs
`loginctl enable-linger "$USER"` so the stack comes up at boot with nobody logged in:

```bash
systemctl --user status workstation-pulse workstation-pulse-proxy
journalctl --user -u workstation-pulse -f
```

If there is no user manager (containers, minimal images — `systemctl --user` cannot
reach a bus), it falls back to `stack-user.sh`, which runs the same two processes with
`nohup` and pid files and says so out loud. That fallback is **not** a boot mechanism:
add it to your session autostart, or install the user units on a host that has a real
user manager. `~/.config/workstation-pulse/stack.env` is the single source of truth for
ports and paths shared by the installer, `stack-user.sh` and the units, so a custom
`--collector-port` cannot drift between them.

**Re-running the installer is safe and is how you change it.** A second run with no
flags inherits the recorded ports and Caddy path instead of resetting them to the
built-in defaults (it used to rewrite `stack.env` to `8443/8090` while the generated
Caddyfile and the running proxy stayed on the real ports, and dropped
`WP_CADDY_BIN`, which made the next run report "no caddy binary found" and install
the collector only). An explicit `--proxy-port`/`--collector-port` still wins, and
`--lan-ip` overrides the address recorded in `stack.env` — without it the previous
address is kept, because it is baked into the certificate's IP SAN and re-detecting
on a multi-homed box would silently re-mint a certificate no client trusts.

Because the shipped Caddyfile turns Caddy's admin endpoint off, there is no
`caddy reload`: a changed Caddyfile only reaches a running proxy if something
restarts it. The installer now compares the Caddyfile's mtime with the proxy
*process* start time and restarts it when the process is older ("the running proxy
predates the current Caddyfile"), which is what applies a routing, certificate or
log-scrubbing change. A re-run that changes nothing leaves the process, its sockets
and the file untouched. Guards: `backend/tests/test_installer_rerun.py`.

So after pulling a proxy-config fix, the one command that applies it live is:

```bash
./deploy/install-user.sh && ./deploy/stack-user.sh status
```

**What rootless cannot do**, so the dashboard does not quietly lie to you:

* No ports below 1024 (that needs root or `CAP_NET_BIND_SERVICE`), so you cannot take
  over `https://host/` on 443; the proxy listens on `:8443`, same as the root install.
* `caddy trust` is unavailable: it requires Caddy's admin API, which the shipped
  Caddyfile turns off so a second Caddy cannot fight the first over `:2019`, and it
  writes *system* trust stores. Import the printed `root.crt` into the browser instead
  (`certutil -d sql:$HOME/.pki/nssdb -A` for Chrome/Chromium per user, Settings →
  Certificates for Firefox, Keychain Access for macOS), or use `--cacert` / `WP_CA_BUNDLE`.
* Collectors that need privileges report `unavailable`, honestly, with the command they
  tried: the systemd journal needs `systemd-journal` group membership (or
  `journalctl --user`), and the Incus socket needs the incus group. `sensors`,
  `nvidia-smi`, `zpool` and `ipmitool -I lanplus` all work as an ordinary user.
* The loopback-only rule is unchanged: the collector binds `127.0.0.1`, and the proxy is
  the only listener. Verify: `ss -ltnp | grep 8190` (or `8090`) must show `127.0.0.1`.
  On a host without `ss`/`netstat`, read the kernel table instead —
  `awk '$4=="0A"' /proc/net/tcp` lists LISTEN sockets with the port in hex (`8190` =
  `1FFE`, `8090` = `1FA3`) and the address little-endian (`0100007F` = `127.0.0.1`).

Proven in this dev container (no root, no user manager → fallback runtime):
`https://localhost:8543/api/health` → `200` with CA verification, `wss://…/ws/telemetry`
upgraded with backfill for 3 nodes, token matrix `200 / 403 / 200` (valid header / bad
token / legacy `?token=`), a rootless `--no-serve` agent accepted
(`/api/health → agent_pushes: ["<node-id>"]`), 0 raw token values in the access log, and
nothing created under `/etc`, `/var/log/caddy` or `/var/lib`.

### Trust the certificate on the *client*

Caddy's local CA is private to the machine, so a browser elsewhere will not trust it
until you export it. `install.sh` copies the root to
`/etc/ssl/certs/workstation-pulse-ca.crt` and runs `caddy trust` for the local
machine. For a remote client, copy that root CA (also at
`/var/lib/caddy/.local/share/caddy/pki/authorities/local/root.crt`) into its trust
store, then point the Canvas App at `https://<host>:8443`.

### Point host agents at the proxy too

Across a network, prefer `agent_push` through the proxy (the agent needs no listening
port), and note the per-node token is not optional — with `WP_REQUIRE_NODE_TOKEN=1`
(the default) the collector refuses a tokenless node outright, and the dashboard shows
that node's sections as **UNAUTHORIZED** with the fix in the message:

```bash
WP_NODE_TOKEN=$(curl -s -X POST http://127.0.0.1:8090/api/nodes/<node-id>/token \
                  | python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])')
./run.sh agent <node-id>         # loopback: plain http is fine
# from another machine, through the proxy:
python3 host-agent.py --node-id <node-id> --server https://<collector-host>:8443
```

Tokens are compared with `secrets.compare_digest`. The same value authenticates both
transports: `X-Node-Token` header (preferred) for pushes and for the collector's
polls, or a `?token=` query parameter for agents configured the old way. A refusal is
`403 node has no agent token`, and the UI surfaces it as an **UNAUTHORIZED** badge
rather than a generic error.

### What the proxy config guarantees

* `Access-Control-Allow-Private-Network: true` — Chrome refuses an HTTPS page
  talking to loopback unless this is present, and the backend cannot add it in a way
  a secure page will accept; the proxy must.
* The proxy fronts **the collector only**. There is no `/telemetry.json` route on the
  collector, so an `agent_poll` node's agent port (`:8091`) is still reached directly
  over the LAN. Across a network or an untrusted segment use `agent_push` instead: the
  agent POSTs `/api/agent/push` through this same TLS listener and needs no inbound
  port at all.
* **Credential scrubbing in *both* loggers.** Request headers are dropped entirely
  and `?token=` is stripped from the logged URI. Caddy's access encoder dumps the
  whole header map by default and auto-redacts only `Cookie`/`Authorization`, so a
  custom auth header like `X-Node-Token` would otherwise be written in clear — a
  credential that allows injecting telemetry and pulling BMC passwords out of
  `/api/agent/config`. The log file is written `0640`.
  That filter only applied to the site's named logger. A request whose `Host`
  header matches **no site** is logged by Caddy's *default* logger instead —
  stderr, so the journal or `~/.local/state/workstation-pulse/proxy.log` — and
  those records carry the full header map. Measured on Caddy 2.9.1 against the
  previous config: a push with `Host: <an address this proxy does not serve>` put
  the raw token in the process log (3 values), while every access-log check still
  passed. The global `log { format filter … }` block now applies the same
  scrubbing there; re-measured after the change: 0 credential values, 0 header
  maps in either sink (`backend/tests/test_proxy_log_scrubbing.py`,
  `scripts/proxy-e2e.sh`, `deploy/host-bridge/verify-bridge.sh` §4b).
* **No listener on port 80, ever.** Every site is published on an explicit high port, but
  Caddy's automatic HTTPS would still add an HTTP→HTTPS redirect server on **80** for the
  names it manages. A rootless proxy (a systemd *user* unit) cannot bind it — Ubuntu keeps
  `net.ipv4.ip_unprivileged_port_start` at 1024 — and because that bind happens while the
  whole http app loads, the failure is fatal to the TLS listener too: the dashboard port
  answers nothing while the collector is healthy. The config therefore sets
  `auto_https disable_redirects`. It does **not** use `auto_https off`, which would also
  stop the local CA issuing our certificates, and the units keep `NoNewPrivileges=true`
  rather than gaining `CAP_NET_BIND_SERVICE`. `wp_caddy_gate` refuses any adapted config
  that would bind :80; a root install that really wants port 80 opts in explicitly with
  `WP_ALLOW_PORT80_REDIRECTS=1`.
* **The collector keeps binding loopback.** Re-check after any change:
  `ss -ltnp | grep 8090` must show `127.0.0.1`, never `0.0.0.0`.
* **The scrubbing works on an old distro Caddy too.** Both `format filter` blocks use
  `wrap json` + a nested `fields { … }` group. The flat shorthand
  (`format filter { request>headers delete … }`) is a Caddy ≥ 2.8 parse feature —
  Ubuntu 24.04 / Debian 13 ship **2.6.2**, whose parser stops with
  `unrecognized subdirective request>headers` — and 2.6.2 also has no default wrapped
  encoder, so a block without `wrap` adapts fine but then fails at run time with
  `missing "wrap"`. Measured on real binaries (2.9.1 and `2.6.2-12+deb13u1` from the
  distro repo): with the portable form both releases start, serve the same routes and
  write **0** token values / **0** header maps; delete the global block and the same
  probe writes 2 / 1. The only accepted difference on 2.6.2 is `mode 0640`, which that
  release has no subdirective for — `UMask=0077` in the units and `umask 077` in
  `stack-user.sh` keep the file owner-only either way.
  Every path that starts Caddy runs `deploy/lib/caddy-compat.sh`'s `wp_caddy_gate`,
  which versions the binary and asserts the scrubbing on the *adapted JSON* of the
  config it is about to run, then refuses to start the proxy rather than run it
  unscrubbed. Guards: `backend/tests/test_deploy_caddy_compat.py`,
  `backend/tests/test_proxy_log_scrubbing.py`.

### The host bridge: reach a collector that runs inside Incus

The collector binds `127.0.0.1` and the TLS proxy fronts it — inside the Incus
container. A browser on another LAN device then has no route: the container's
address is a private bridge network, not the LAN. `deploy/host-bridge/` fixes
that with one small program that runs **on the Incus host**:

```
browser on the LAN
   └─https://<host LAN address>:8543─→  wp-host-bridge.py (on the Incus host)
                                          └─TLS, untouched→ Caddy (in the container)
                                                               └─http→ collector 127.0.0.1:8090
```

It is a **TLS passthrough relay**, stdlib-only, one mode:

* the proxy keeps the only private key, so the bridge cannot MITM anything and no
  second CA has to be trusted by browsers or agents;
* `X-Node-Token` and every other header travel byte for byte, so the collector's
  own token gate is the only authentication in the path — nothing to keep in sync;
* WebSockets need no special handling: a TCP relay carries a `101 Switching
  Protocols` like any other response.

Two gates keep the published port narrow: an IPv4 allowlist (`--allow`, default
RFC1918 + loopback) and the TLS gate — anything that is not a `ClientHello`
(cleartext HTTP, a scan, an ALPN probe) is dropped before a single byte is relayed.
The relay **refuses to publish the collector**: `--upstream …:8090` exits with a
usage error unless you pass `--allow-collector-port` deliberately, because that
path would put node tokens and BMC credentials on the LAN in cleartext.

One command on the Incus host — **zero arguments**: discovery finds the collector
proxy on its own (Incus runtime, mDNS/DNS-SD `_telemetry-bridge._tcp.local`, the
HMAC-signed UDP beacon, then DNS SRV), so there is no container name, no IP and no
LAN address to hardcode:

```bash
curl -fsSL -o /tmp/install-host-bridge.sh \
  https://raw.githubusercontent.com/<your-fork>/main/deploy/host-bridge/install-host-bridge.sh
bash /tmp/install-host-bridge.sh
```

It prints the origin to paste into Agent Canvas (e.g. `https://<host-lan-ip>:8543`).
If discovery finds nothing on your network, pin it explicitly instead:

```bash
bash /tmp/install-host-bridge.sh --container <incus-container-name>   # needs the incus CLI here
bash /tmp/install-host-bridge.sh --container-ip <collector-proxy-ip>  # Incus runs elsewhere
```

(the repo has no remote configured, so fetch the file however you normally move
files onto that host — `scp`, or `git clone`; the script needs no build step.)

Re-running it is how you move the bridge after the container's address changes:
it compares the config it is about to write with what is running, restarts the
relay only when something actually changed, and refuses to install if the port it
would publish is already taken (an unchanged re-run leaves a healthy relay and
every browser socket alone). The nohup fallback keeps a pid file in
`~/.local/share/workstation-pulse/bridge.pid` so a re-run replaces its own
previous relay instead of dying on `EADDRINUSE` while the summary still prints the
new upstream.

With no arguments it discovers the collector proxy (Incus runtime, mDNS/DNS-SD,
UDP beacon, DNS SRV) and, when a container name is given, finds the container's
current address through `incus list`; either way it proves the proxy behind the
address really serves the collector, copies `wp-host-bridge.py` to
`~/.local/share/workstation-pulse/bridge/`, writes
`~/.config/workstation-pulse/bridge.env`, installs a **systemd user unit** plus a
refresh timer, and turns on lingering so the whole thing comes back after a reboot
with nobody logged in. No sudo: the published port is unprivileged and every file
lives under `$HOME`. If the host has no user manager (NixOS, containers, minimal
images) it starts with `nohup` and says so out loud rather than pretending it
survives reboots.

Then the origin to paste into Agent Canvas is the one it prints, e.g.
`https://<host-lan-ip>:8543`.

| file | role |
| --- | --- |
| `deploy/host-bridge/wp-host-bridge.py` | the relay: TLS gate, allowlist, per-connection upstream re-resolution, `--probe`, `--self-test`, JSON counters |
| `deploy/host-bridge/install-host-bridge.sh` | one-command install on the host, including a post-install self-check through the relay |
| `deploy/host-bridge/wp-host-bridge.service` | systemd **user** unit: `Restart=always`, `WantedBy=default.target`, settings from `bridge.env` |
| `deploy/host-bridge/wp-host-bridge-refresh.{sh,timer,service}` | re-reads the container's address every 2 min, repoints `bridge.env` and restarts the bridge only when it actually moved; also re-checks that the published origin still carries a valid certificate |
| `deploy/host-bridge/wp-bridge-check.py` | stdlib-only client for the *browser* side: tcp, CA-verified TLS + SANs, `/api/health`, PNA header, raw `wss://` upgrade and first frame, cleartext refused, collector port not published |
| `deploy/host-bridge/verify-bridge.sh` | end-to-end harness: starts a real proxy + collector + relay and runs all of the above, including restart recovery and an address move |

**Auto-start and recovery, what each piece is for.** `Restart=always` plus linger
covers a crash and a reboot. The relay re-resolves/reconnects its upstream on
*every* connection, so a container that restarts and keeps its address recovers
with the bridge untouched — measured below. A container that comes back on a
*different* address is followed by the refresh timer, which rewrites `bridge.env`
and restarts the unit. `--pin` inverts that into a loud denial for deployments that
treat an address change as an incident.

### IP-literal origins: `WP_LAN_IP` and why the bridge does not terminate TLS

Pasting `https://192.168.1.1:8543` into a browser is the common case for a
dashboard on a LAN with no DNS, and it fails for a reason that is easy to
misdiagnose as "the proxy is down":

* A client **sends no SNI for an IP literal** (RFC 6066 forbids it, and Chrome,
  curl and CPython all behave the same — measured here with both
  `openssl s_client` and `ssl.SSLContext.wrap_socket(server_hostname="…")`).
* A proxy with no SNI needs something else to select a site on. Caddy's
  `default_sni` supplies it.

The exact rule, measured on Caddy 2.9.1 by dialling the same listener from
different local addresses with a no-SNI `ClientHello` (`WP_LAN_IP=172.17.0.X`):

| config | connection arrives on | certificate served |
| --- | --- | --- |
| LAN **site** present, **no** `default_sni` | `172.17.0.X` (a site address) | `IP Address:172.17.0.X` — works |
| LAN **site** present, **no** `default_sni` | `127.0.0.2` (not a site address) | **`tlsv1 alert internal error`** |
| LAN **site** present, **no** `default_sni` | `127.0.0.1` (`127.0.0.1:8443` is a site) | `IP Address:127.0.0.1` — right for that address, wrong for the LAN URL |
| LAN site present **with** `default_sni` | `127.0.0.2` or any address that is **not** itself a site name | `IP Address:172.17.0.X` — works |
| LAN site present **with** `default_sni` | `127.0.0.1` (still a site name) | `IP Address:127.0.0.1` — the site match wins over `default_sni` |

So the site address and `default_sni` do different jobs, and a relay needs both:

* **`default_sni`** picks the certificate when the hello carries no name *and* the
  connection did not arrive on an address that is itself a site name.
* **the site address** decides whether a *direct* connection to the proxy on its
  own (container/LAN) address is served at all — which is exactly what
  `--upstream <container-ip>:8543` produces.

The last row is the trap that makes `--upstream 127.0.0.1:<port>` unworkable for an
IP-literal origin: `127.0.0.1:8443` is one of the shipped site addresses, so the
proxy serves the loopback certificate there even with `default_sni` set, and the
browser's check against the LAN address in its URL fails. Point `--upstream` at
the proxy's container or LAN address instead. `wp-host-bridge.py` warns at start
when you point it at loopback, and `verify-bridge.sh` reproduces the wrong-name
answer on purpose so the warning is demonstrably not theoretical.

The fix lives in the proxy, not in the bridge:

```
{
    default_sni {$WP_LAN_IP:127.0.0.1}
}
localhost:8443, 127.0.0.1:8443, {$WP_LAN_IP:127.0.0.1}:8443 { ... }
```

`WP_LAN_IP` must be the **address the browser dials**, because it becomes the
certificate's IP SAN. The installers resolve it once through
`deploy/lib/lan-ip.sh` (`wp_lan_ip`) and put the same value into the proxy
environment and the printed origin:

| installer | where the value lands |
| --- | --- |
| `deploy/install.sh` | drop-in `Environment=WP_LAN_IP=` on the caddy unit; nginx gets `IP:` in its self-signed SAN and a `server_name` |
| `deploy/install-user.sh` | uncommented `Environment=WP_LAN_IP=` in the user proxy unit, and `stack.env` for `stack-user.sh` |
| `deploy/host-bridge/install-host-bridge.sh` | printed origin, the post-install self-check, and the refresh timer's certificate check |

`--lan-ip <address>` overrides detection on every one of them. Detection
prefers `10/8`, then `192.168/16`, then other `172.16/12`, and only falls back
to the docker bridge when there is nothing else — a bare `hostname -I | awk
'{print $1}'` returns those in arbitrary order and mints a certificate nobody
can validate. The placeholder always carries a default (`{$WP_LAN_IP:127.0.0.1}`)
so an unset variable still validates; note that Caddy rejects `{$VAR}` with no
default, and also rejects `VAR=` set-but-empty, so the installers omit the
assignment entirely when nothing was detected.

**The host bridge is a TLS passthrough relay, one mode only.** An earlier
"terminate TLS on the host" variant was built and measured rather than assumed:
under a sequential HTTPS hammer it lost 30–50% of requests (passthrough: none),
it needed a second private key on the host and a second trust decision in the
browser, and `default_sni` already solved the name problem for free. It is not
in `wp-host-bridge.py`, and `deploy/host-bridge/make-host-cert.sh` was deleted
with it. What the relay does keep: it refuses cleartext HTTP on a TLS port, and
it gates on a TLS `ClientHello` (so a stray scan gets `RST`, not a hang).
Refused peers therefore see a reset rather than a clean close — that is the
`MSG_PEEK`-style first-byte inspection, not a bug.

Verify the whole path from a machine on the LAN (the bridge host can also run it):

```
python3 deploy/host-bridge/wp-bridge-check.py \
    --origin https://192.168.1.1:8543 --ca /path/to/caddy-root.crt \
    --lan-ip 192.168.1.1 --window 20
```

It reports tcp, CA-verified TLS (with the SANs it saw), `/api/health`, the PNA
header, the WebSocket upgrade, frame **cadence** (p50/p95 against the 1.5 s
target), that cleartext is refused, and that the collector port is not published.
Measured through a relay in front of a `{$WP_LAN_IP}` Caddy (2026-12-12):
9 checks, 0 failed, `p50=1.501s p95=1.517s`, 15 frames over 20 s. `--probe-ca` is what makes a certificate-name failure
visible: without it the probe cannot report SANs at all, because
`getpeercert()` returns nothing for an unverified handshake.

### Verify, in order

```bash
curl -s  -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8090/api/health    # 200 = collector up
curl -sk -o /dev/null -w '%{http_code}\n' https://localhost:8443/api/health   # 200 = proxy path
sudo caddy validate --config /etc/caddy/Caddyfile
```

For the checks that are actually load-bearing — the ingest auth matrix through TLS,
access-log secrecy, and a real `wss://` upgrade with backfill — run the committed
probe instead of hand-rolled curls:

```bash
scripts/proxy-e2e.sh --base https://localhost:8443 --token "$WP_NODE_TOKEN"
scripts/proxy-e2e.sh --base https://localhost:8543 \
    --collector http://127.0.0.1:8190 --node <node-id> --rotate-token   # rootless stack
# the process-log sink too (it is not guessed: pass it explicitly)
scripts/proxy-e2e.sh --base https://localhost:8543 --token "$WP_NODE_TOKEN" \
    --process-log ~/.local/state/workstation-pulse/proxy.log
```

And the bridge, end to end — relay, TLS proxy, collector, restart recovery and an
address change — with one command:

```bash
./deploy/host-bridge/verify-bridge.sh                     # starts its own stack
./deploy/host-bridge/verify-bridge.sh --origin https://192.168.1.1:8543 \
      --ca ~/.local/share/workstation-pulse/ca/workstation-pulse-ca.crt
                                                          # checks a stack already running
```

Pass `--token` the value the agent is configured with, or `--rotate-token` to mint a
new one. Rotation invalidates any agent already pushing, so it is never implicit;
without either, the script still verifies health, POST forwarding and WSS, and says
which checks it skipped.
Direct works but proxied does not → the proxy. `127.0.0.1` works but your hostname
fails → Caddy has no certificate for that name (gotcha 1 below).

**Version and scrubbing checks that only mean something on a real host.** A distro
Caddy is often older than the one the config was written against, and this stack
refuses to start a proxy whose log scrubbing it cannot verify:

```bash
caddy version                          # the config is exercised on 2.6.2 and 2.9.1
source deploy/lib/caddy-compat.sh
wp_caddy_gate "$(command -v caddy)" /etc/caddy/workstation-pulse.caddyfile   # system
wp_caddy_gate "$(command -v caddy)" ~/.config/workstation-pulse/Caddyfile    # rootless
# then prove it live, with a value that is not a real credential:
CANARY=canary-$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')
curl -sk --http1.1 -X POST "https://localhost:8543/api/agent/push?node_id=x&token=$CANARY" \
     -H "Host: no-such-site.invalid:8543" -H "X-Node-Token: $CANARY" \
     -H 'content-type: application/json' -d '{"node_id":"x","ts":0,"sections":{}}'
sleep 2; journalctl -u caddy --since "1 min ago" | grep -c "$CANARY"   # must be 0
# (rootless: the process log is a file, not the journal —
#  grep -c "$CANARY" ~/.local/state/workstation-pulse/proxy.log)
# and the collector must have exactly one listener, on loopback:
ss -ltn | awk '$4 ~ /:8090$/'                                     # 127.0.0.1:8090 only
```

Grep for the token **value**, never for the word `X-Node-Token`: the CORS header
*name* appears in ordinary access records.

### nginx, and two gotchas

`deploy/reverse-proxy/nginx.conf` is the equivalent for an existing nginx front door
(it needs `proxy_http_version 1.1`, an explicit `Upgrade`/`Connection` pair, a long
`proxy_read_timeout` for the socket, and a `log_format` that logs `$uri` not
`$request` for the same credential-leak reason). It is syntax-reviewed, not
live-tested here — no nginx binary in this dev container — whereas the Caddyfile is
the one exercised end-to-end. nginx issues no certificate for you; `install.sh`
generates one with `openssl` and passes `-addext subjectAltName` for
`localhost` / `127.0.0.1` / the machine hostname.

1. **Caddy needs an HTTPS-capable address.** A bare `localhost:8443` or
   `127.0.0.1:8443` makes Caddy manage an internal CA; a *public* domain makes it
   order a real certificate and bind 80/443, which fails until DNS points here.
2. **Do not proxy to a bare IP.** `reverse_proxy https://172.17.0.X:8443` fails the
   handshake on SNI/verification even where `https://localhost:8443` succeeds. The
   upstream here is always loopback http, so it does not arise, but it is the usual
   cause of a 502 from a hand-rolled proxy. (This is Caddy as the *client*; it is a
   different question from a browser dialling this proxy at an IP literal, which
   does work — see the certificate-selection table under 'IP-literal origins'.)

## 6. Layout

```
workstation-pulse/
├── run.sh                       one-command build + start + agent + stop
├── deploy/
│   ├── install.sh               root install: /opt tree + system units + Caddy/nginx
│   ├── install-user.sh          rootless install: $HOME tree + user units
│   ├── stack-user.sh            rootless control: systemctl --user, or nohup fallback
│   ├── workstation-pulse.service        system unit: collector, loopback-only
│   ├── workstation-pulse-agent.service  system unit: host agent
│   ├── lib/lan-ip.sh            the one LAN-address resolver the installers share
│   ├── lib/venv.sh              the isolated Python environment (PEP 668) the
│   │                            installers and run.sh share
│   ├── lib/caddy-compat.sh      Caddy version + log-scrubbing gate: refuse to
│   │                            start a proxy that cannot honour the config
│   ├── user/                            the same three roles as user units
│   │   ├── workstation-pulse.service
│   │   ├── workstation-pulse-proxy.service
│   │   └── workstation-pulse-agent@.service   (instance per node id)
│   ├── host-bridge/             relay from the Incus *host* to the container proxy
│   │   ├── wp-host-bridge.py              stdlib TLS passthrough + gates + --probe
│   │   ├── install-host-bridge.sh         one-command install on the host
│   │   ├── wp-host-bridge.service         systemd user unit (Restart=always)
│   │   ├── wp-host-bridge-refresh.{sh,service,timer}  follows a container address change
│   │   ├── wp-bridge-check.py             stdlib client-side check, run it on the browser host
│   │   └── verify-bridge.sh               end-to-end harness: relay + proxy + collector
│   └── reverse-proxy/
│       ├── Caddyfile            https+wss front door, scrubbed access *and* process log
│       └── nginx.conf           equivalent for an existing nginx front door
├── backend/
│   ├── requirements.txt
│   ├── agent/host-agent.py      standalone single-file collector (push + serve)
│   ├── data/                    sqlite (nodes, pinned services, bmc secrets, tokens)
│   ├── certs/                   material for the collector's own WP_TLS=1 mode
│   ├── tests/test_agent_auth.py hermetic auth/ingest tests (no hardware needed)
│   └── app/
│       ├── main.py              REST + WebSocket + static UI, scheduler tick
│       ├── server.py            `python -m app.server` entry point
│       ├── config.py            ports, cadence, retention, timeouts, thresholds
│       ├── database.py          aiosqlite schema, seed nodes, pin storage
│       ├── orchestrator.py      parallel collection + series extraction
│       ├── ringbuffer.py        per-node in-memory time series (30 min)
│       ├── agenthub.py          agent push ingest, tokens, freshness
│       ├── ws.py                broadcast hub, per-client queues
│       └── collectors/          shell · transport · system · thermals · gpus
│                                bmc · incus · services
├── apps/
│   └── workstation-pulse/       OpenHands Canvas App (see §8)
│       ├── src/{host.ts,app}       App shell + connection policy
│       ├── src/shared/             mirrored frontend presentation code
│       ├── scripts/                sync-shared.mjs, publish-entrypoint.mjs, validate.mjs
│       └── tests/                  vitest suite
└── frontend/
    ├── index.html  vite.config.ts  tailwind.config.js  tsconfig.app.json
    └── src/
        ├── main.tsx  App.tsx  index.css      design tokens + scroll motion
        ├── styles/   tokens.css  components.css   (design system, mirrored)
        ├── lib/      types.ts  store.ts  socket.ts  format.ts  theme.ts
        └── components/
            ├── primitives.tsx     BentoCard, Sparkline, RadialGauge, LinearBar,
            │                      StatusPill, CollectorNotice, Metric
            ├── cards-host.tsx     system/overview + component thermals
            ├── cards-gpu-bmc.tsx  GPU farm + BMC/IPMI health
            ├── cards-incus.tsx    Incus instances + action buttons
            ├── cards-services.tsx systemd list + journalctl slide-over drawer
            └── node-modal.tsx     + Add Node / BMC (with BMC + Redfish + tokens)
```

The Canvas App does not import from `frontend/` — it reuses the same code by keeping
literal copies under `apps/workstation-pulse/src/shared/` (`lib/*`, `components/*`,
`styles/*.css`) plus generated views derived from the SPA shell.
`apps/workstation-pulse/scripts/sync-shared.mjs` is the single source of that mapping:
`npm run sync` writes the copies and `npm run check-sync` fails on drift. Both already
run inside the App build (`npm run build`), so the two dashboards cannot diverge
silently.

---

## 7. API

```bash
curl -s localhost:8090/api/health                 # scheduler + node summary
curl -s localhost:8090/api/nodes                  # registry (secrets redacted)
curl -s localhost:8090/api/nodes/my-workstation/snapshot
curl -s "localhost:8090/api/nodes/my-workstation/history?window=900"
curl -s "localhost:8090/api/nodes/my-workstation/logs/incus?lines=100"
curl -s -X POST localhost:8090/api/incus/my-workstation/<container>/restart
curl -s -X POST localhost:8090/api/nodes/my-workstation/services/pin \
     -H 'content-type: application/json' -d '{"unit":"docker.service"}'
python3 -m websockets "ws://localhost:8090/ws/telemetry?window=900"   # live stream
```

Interactive docs: **http://localhost:8090/docs**.

WebSocket frames: one `hello` (window metadata + full backfill of the last 30 min
per node) then `tick` frames carrying `{snapshots, series, nodes, clients,
tick_seconds}`. Client→server: `subscribe`, `poll`, `ping`.

---

## 8. Run it inside Agent Canvas (OpenHands App)

The same dashboard ships as a Canvas App: one page at `/pulse` in the Canvas
sidebar, built from the standalone frontend's components verbatim.

```bash
cd apps/workstation-pulse
npm install
npm run build      # sync shared code → typecheck → bundle → publish extension.js
npm run check      # official canvas-extension-api validator
npm test           # 101 vitest+jsdom tests against the real entrypoint
                   # (3 more run only when WP_LIVE_ORIGIN=<reachable collector>)
```

`npm run build` emits a single self-contained browser ESM file (`extension.js`,
~777 kB / 189 kB gzipped) at the package root, which is what
`canvas-extension.json` declares as the entrypoint. React, framer-motion,
lucide, Tailwind utilities and the neumorphic design tokens are all inside it:
no bare imports, no sibling assets, no source maps, no CommonJS tokens.

### Install into a running Agent Canvas

```bash
# 1. build first — the generated entrypoint is what gets installed
(cd apps/workstation-pulse && npm run build)

# 2. install from the local package directory
curl -s -X POST -H "Authorization: Bearer $LOCAL_BACKEND_API_KEY" \
     -H 'content-type: application/json' \
     -d '{"source":"/projects/workstation-pulse/apps/workstation-pulse","force":true}' \
     http://127.0.0.1:18000/api/canvas-extensions/install

# 3. enable it (a fresh install lands disabled; a `force` reinstall of the
#    same package keeps the existing enabled state — check the response)
curl -s -X PATCH -H "Authorization: Bearer $LOCAL_BACKEND_API_KEY" \
     -H 'content-type: application/json' -d '{"enabled":true}' \
     http://127.0.0.1:18000/api/canvas-extensions/installed/workstation-pulse

# 4. confirm the installed copy is the build you just made — installs are
#    copies, not symlinks, so a stale install keeps serving the old UI
md5sum apps/workstation-pulse/extension.js \
       ~/.openhands/canvas-extensions/installed/workstation-pulse/extension.js
curl -s -H "Authorization: Bearer $LOCAL_BACKEND_API_KEY" \
     http://127.0.0.1:18000/api/canvas-extensions/installed/workstation-pulse/bundle | md5sum
```

Then reload Canvas and open **Workstation Pulse** in the sidebar
(URL: `/canvas/extensions/workstation-pulse/pulse`). Uninstall with
`DELETE /api/canvas-extensions/installed/workstation-pulse`.

### How the App gets data — Sidecar pattern

The collector service is **not** managed by the App. It is a deployment-owned
Sidecar: start it exactly as in §1 (`./run.sh`, or the agent on
`my-workstation` per §3) and the App connects to it from the browser over
`/ws/telemetry` plus the REST endpoints. On first load the App shows a **connect
screen** in three separated regions:

1. **Connection setup** — one origin field plus `connect` / `test` / `scan`.
   `connect` saves the origin and probes it, `test` probes without saving,
   `scan` probes the derived candidate origins (this page's host and localhost,
   across the ports a collector or its TLS front end may listen on — `8443`
   proxy, `8543` host bridge, then cleartext `8090`/`9090`). No address is
   hardcoded: the pre-filled value and every candidate come from
   `candidateOrigins()`, so `https://<lan-ip>:<port>` through the TLS bridge is
   as first-class as a loopback origin. Both TLS-fronted ports are only ever
   probed over https, so a scan never proposes an origin the browser would
   block. A scan also tries the page's own origin first, so a deployment that
   mounts the collector under the same host as Canvas is found without typing
   anything, and `VITE_WP_ORIGIN=https://<host>:<port>
   npm run build` preselects a specific collector at build time — still
   overridable on the screen, and a saved binding always wins.
2. **Connection status** — what was tried, how, when, and the measured result
   (`GET /api/health` answered / refused `NNN` / no answer / blocked before it
   left the browser). Every line comes from a probe that actually ran; an
   unprobed screen says so instead of showing a state.
3. **Troubleshooting** — the guidance that used to sit on the primary screen,
   now collapsed entries (loopback-is-the-browser's-machine, mixed content, the
   LAN https/wss bridge, 401/403/503, how to start the collector, host agents,
   why this is a Sidecar App). The entry the current measurement implicates is
   marked and opened, so the wall of prose is not in the way.

The origin is stored per backend id in browser storage only — the App persists
no secrets itself, and the admin token never appears on this screen. A saved
origin is re-probed on load; if the collector is momentarily down the screen
retries it on a bounded backoff (3 attempts: 2 s, 5 s, 10 s) and labels the
attempt "automatic retry n/3" rather than dumping the operator back into setup.
Once connected, the ribbon reports the **stream**, not the one-off probe:
`streaming · <age of last frame>`, `stream open · no frame yet`, or
`stream reconnecting` — all driven by the shared socket's measured state, never
inferred. Reading the dashboard needs no credential at all: `/api/health`,
`/api/nodes` and `/ws/telemetry` are unauthenticated, so persistence across
reloads costs no secret storage; only node registration and the mutating routes
need `X-Admin-Token`, which stays in `sessionStorage` (per tab) by design.

### Same-origin access, and why it is not available yet

The App's scan puts this page's own origin first, because a collector reachable
at the *same* origin as Canvas removes every cross-origin cost at once: no CORS,
no Private Network Access preflight, and no extra CA for the browser to trust.
That mount does not exist in this deployment yet — `GET <canvas-origin>/api/health`
returns 404 on both the Canvas front end (`:8000`) and the agent server
(`:18000`), so the App currently talks to the collector cross-origin
(`https://<lan-ip>:8543`). Making it same-origin is a proxy/deployment change,
not an App change: mount `/api/*` and `/ws/telemetry` on the host that serves
Canvas, e.g. in the front end's dev proxy

    '/api': { target: 'https://<collector-host>:<tls-port>', secure: false, changeOrigin: true },
    '/ws':  { target: 'wss://<collector-host>:<tls-port>', ws: true },

or as a Caddy `handle_path` route on that host. `secure: false` there concerns
only the proxy's upstream verification; the browser still sees a plain
same-origin https/wss connection. Until that is done, the LAN bridge origin
below is the supported path.

### "cannot reach the collector" — what actually blocks a browser client

The collector already answers preflight with `access-control-allow-origin: *`
(`CORSMiddleware`, `allow_origins/methods/headers=["*"]`, and
`allow_private_network=True`). If a browser page still cannot reach it, one of
these three is the cause:

| Symptom | Cause | Fix |
| --- | --- | --- |
| `fetch` blocked, no response in devtools | **Private Network Access**: Chrome blocks a secure/remote page from calling a loopback/LAN service unless the preflight returns `Access-Control-Allow-Private-Network: true` | fixed server-side — `allow_private_network=True` (Starlette ≥ 0.47) |
| `ws://` refused from an **https** page | browsers forbid insecure WebSockets from a secure page; CORS cannot lift this | `WP_TLS=1 ./run.sh` → https + `wss://` with a self-signed cert (SANs: `localhost`, `127.0.0.1`, every global IPv4) |
| reachable from the sandbox, not from your browser | the service is running inside a container/VM; `127.0.0.1` there is **not** your `127.0.0.1` | run it on the browser's machine, or use the host's LAN address (printed by `run.sh`) / `docker -p 8090:8090` / an SSH tunnel |
| `net::ERR_CERT_AUTHORITY_INVALID`, and the App reports "no answer" | the TLS front end signs with its **own CA**, which this browser does not trust. The name can be correct and it still fails — measured: `https://<lan-ip>:8543` serves `SAN IP Address:<lan-ip>` from a `Caddy Local Authority`, so the hostname matches and only trust is missing | import the root once per browser: `~/.local/share/workstation-pulse/ca/workstation-pulse-ca.crt` → `sudo cp … /usr/local/share/ca-certificates/ && sudo update-ca-certificates` (Chrome/Firefox on Linux read that store; Firefox can import it under Settings ▸ Privacy ▸ Certificates ▸ Authorities). A `ts.net`/Tailscale Serve hostname avoids the import entirely. The App will not bypass verification to help you here |

`run.sh` prints the exact origins to paste, and the App's connect panel names the
specific reason instead of blaming CORS.

Two deliberate limits, both surfaced in the UI rather than hidden:

* **Agent Server managed backends are not used here.** The v1.68.0 server in
  this stack exposes `POST /api/canvas-extensions/installed/{name}/backend/prepare`
  and `…/start`, and advertises `canvas_app_backend_enable_lifecycle_v1`, but not
  `canvas_app_backend_bridge_v1`; `GET /app-backends/{name}/session` answers
  `503 Canvas App backend ingress is not configured`. Without an ingress origin
  there is no browser-reachable route to a managed backend, so the App does not
  declare a `backend` block or guess a port. The connect panel says the same.
* **Mixed content is checked before connecting.** An https Canvas page cannot
  open an http collector or a `ws://` socket, so the App rejects that
  combination with instructions (front the collector with TLS, or open Canvas
  over http on the same machine). Cleartext http collectors are only allowed for
  loopback targets. See `src/host.ts:connectionPolicy()`.

### Reachability inside this sandbox (measured, not assumed)

Measured again on 2026-12-12 with the rootless stack running here (collector
`127.0.0.1:8090`, Caddy on `:8543`, `WP_LAN_IP=192.168.1.1`):

| Path | Status |
| --- | --- |
| `https://localhost:8543/api/health` (proxy, in-sandbox) | `200`, verifies against the stack's own CA |
| `https://172.17.0.X:8543` (this container's own sandbox address) | TCP **open**, handshake **fails verification**: the certificate names `192.168.1.1`, not `172.17.0.X`. `172.17.0.X` is not a site address, so `default_sni` serves the `WP_LAN_IP` certificate |
| `http://192.168.1.1:8000/canvas/…` (App + REST via the routed agent server) | `200` — the laptop already loads Canvas from here |
| `192.168.1.1:8543`, `:8443`, `:8090` (the workstation's LAN address, from inside this container) | **TCP REFUSED, not filtered** — the sandbox routes to `192.168.1.1` (the host that runs this container), so the connection gets an answer; nothing on that host forwards those ports to the sandbox. No port opened here is reachable from the LAN |
| `172.17.0.X:8543` (the docker bridge gateway) | REFUSED, same reason; `:8000` on it is OPEN, which is how Canvas is published |
| `http://192.168.1.1:8090` (collector port, directly) | **not reachable**; the host publishes no mapping for it — which is the requirement, not a bug |
| a marker bound to `172.17.0.X:8099` | reachable from this container only; `172.17.0.X` (the bridge gateway) and `192.168.1.1` refuse it |
| `/canvas/proxy/<port>/`, `/api/proxy/…`, `/proxy/…` | Canvas returns its own HTML or 404 — not sandbox port proxies |
| `/vscode/proxy/<port>/` (code-server port proxy) | `401` for the session key available in this sandbox |

So the bridge's *published LAN port* cannot be reached from inside this sandbox
by any address, because the sandbox's own LAN address is not published by its
host. That is a property of this container, not of the bridge: `verify-bridge.sh`
exercises the identical code path end to end (relay → Caddy → collector) with the
LAN address being one the machine actually owns, and the rootless stack here is
live on `:8543`. The shape that works from the laptop without a tunnel remains the
Canvas App page (`/canvas/extensions/workstation-pulse/pulse`), with monitored
hosts reporting *to* the collector over the same published origin — push only
needs the agent to reach the collector, never the reverse. If the collector is
ever run where the host *does* publish its port,
`WP_HOST=0.0.0.0 WP_ADMIN_TOKEN=… ./run.sh` binds it, and `run.sh` labels those
addresses UNVERIFIED while running inside a container.
* **Mixed content is checked before connecting.** An https Canvas page cannot
  open an http collector or a `ws://` socket, so the App rejects that
  combination with instructions (front the collector with TLS, or open Canvas
  over http on the same machine). Cleartext http collectors are only allowed for
  loopback targets. See `src/host.ts:connectionPolicy()`.

Shared presentation code lives in `frontend/src/{components,lib,styles}` and is
mirrored into `apps/workstation-pulse/src/shared/` by
`scripts/sync-shared.mjs`; `npm run build` fails if the mirror drifts, and the
standalone app's behaviour is unchanged (verified: `cd frontend && npm run build`).

---

## 9. Install on NixOS (`nix/` + `flake.nix`)

The repo ships a Nix package and a NixOS module for the host agent so it can be
installed declaratively on any NixOS machine — no `scp`, no manual unit file.

**What the package does.** `nix/package.nix` wraps `backend/agent/host-agent.py`
as `$out/bin/workstation-pulse-agent` with `makeWrapper`: an explicit nixpkgs
interpreter and a PATH carrying every telemetry utility the agent probes for
(`python3`, `lm_sensors`, `zfs`, `ipmitool`, `incus`, `systemd`, `coreutils`,
`gnugrep`, `gawk`, `iproute2`, `procps`, `util-linux`), plus an optional
`nvidiaPackage` input and an appended
`/run/current-system/sw/bin:/run/wrappers/bin` so `nvidia-smi` resolves even
when the NVIDIA driver lives outside the store. A wrapper is required because
NixOS has no `/usr/bin/env` and no `/usr/bin/python3`: a unit that execs either
fails at step EXEC and `Restart=always` turns that into a flap loop.

**What the module does.** `nix/module.nix` defines
`services.workstation-pulse-agent` and configures
`systemd.services.workstation-pulse-agent` with hardening (`ProtectSystem =
"full"`, `ProtectHome = "read-only"`, `PrivateTmp = true`, `Group = "render"`).
The agent runs **push-only** (`--no-serve` default in `extraArgs`): outbound
HTTPS to the collector, **no listening socket**. The module does **not**
register or recreate the node — the node already exists in the collector DB
with its own per-node token, which the agent reads from `environmentFile`.

### Option summary

`services.workstation-pulse-agent` (the host agent):

| Option | Type | Default | Meaning |
| --- | --- | --- | --- |
| `enable` | boolean | `false` | `lib.mkEnableOption` |
| `package` | package | built package | the agent derivation to run |
| `nodeId` | str | `config.networking.hostName` | node id reported to the collector |
| `serverUrl` | str | `""` | collector base URL, e.g. `https://<collector-host>:8543`. **Empty = zero-config**: the agent discovers the collector over mDNS/beacon/Incus/SRV and enrolls automatically (set `WP_DISCOVERY_SECRET` in the environment file for the cryptographic enrollment path). An explicit `serverUrl` always wins over discovery. |
| `interval` | number | `1.5` | seconds between snapshots |
| `pinnedServices` | listOf str | `[]` | units passed as `--pin` |
| `environmentFile` | nullOr path | `/etc/workstation-pulse/agent.env` | holds `WP_NODE_TOKEN` + `WP_CA_BUNDLE` |
| `extraArgs` | listOf str | `[ "--no-serve" ]` | extra agent flags |

`services.telemetry-bridge` (the LAN HTTPS/WSS relay, the NixOS form of
`deploy/host-bridge/install-host-bridge.sh`):

| Option | Type | Default | Meaning |
| --- | --- | --- | --- |
| `enable` | boolean | `false` | `lib.mkEnableOption` |
| `package` | package | built package | the bridge derivation to run |
| `listen` | str | `":8543"` | dual-stack wildcard bind, no fixed IP |
| `upstream` | str | `""` | collector proxy host:port. **Empty = zero-config**: discovery (mDNS/DNS-SD, UDP beacon, Incus socket/bridge inspection, DNS SRV) instead of a hardcoded address |
| `discover` | bool | `true` | force discovery even when `upstream` is set |
| `allow` | listOf str | `[]` | CIDRs allowed to connect; empty = computed dynamically from active interfaces/Incus bridges |
| `environmentFile` | nullOr path | `/var/lib/workstation-pulse/bridge.env` | auto-bootstrapped on first boot with a random `WP_DISCOVERY_SECRET` (mode 0600) |
| `openFirewall` | bool | `true` | opens the published TCP port + UDP discovery ports |
| `enableMdns` | bool | `true` | enables avahi so the mDNS layer works |
| `discoveryPorts` | listOf port | `[ 5353 4370 ]` | mDNS + HMAC-signed UDP beacon ports |
| `incusAccess` | bool | `true` | incus/incus-admin groups for the Incus discovery layer (no-op off Incus) |
| `extraArgs` | listOf str | `[]` | extra bridge flags (e.g. `[ "--pin" ]`) |

### A. Flake-input usage

Add the flake as an input and import the module in your NixOS configuration:

```nix
# configuration.nix (or a file it imports)
{ inputs, ... }:
{
  imports = [ inputs.workstation-pulse.nixosModules.workstation-pulse-agent ];

  # Host agent: zero-config by default. Omit serverUrl and the agent discovers
  # the collector over mDNS/beacon/Incus/SRV and enrolls automatically.
  services.workstation-pulse-agent = {
    enable = true;
    nodeId = "my-workstation";          # must match the collector node
    # serverUrl = "https://<collector-host>:8543";  # optional: pin the origin
    interval = 1.5;
    pinnedServices = [ "incus" "docker" ];
    # environmentFile defaults to /etc/workstation-pulse/agent.env
    # extraArgs defaults to [ "--no-serve" ] — keep it push-only
  };
}
```

The LAN bridge (the NixOS form of `deploy/host-bridge/install-host-bridge.sh`) is
the same zero-config story: `enable = true` with no `upstream` discovers the
collector proxy, auto-bootstraps its discovery secret on first boot, opens the
firewall and enables avahi — no hardcoded IP, no manual `bridge.env`:

```nix
{
  imports = [ inputs.workstation-pulse.nixosModules.telemetry-bridge ];

  services.telemetry-bridge = {
    enable = true;
    # upstream = "<collector-proxy-host>:8543";  # optional: pin the upstream
    # listen defaults to ":8543" (dual-stack wildcard, no fixed IP)
  };
}
```

With the flake registry / `flake.nix` inputs:

```nix
{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    workstation-pulse.url = "github:you/workstation-pulse";
  };
  # … then imports = [ inputs.workstation-pulse.nixosModules.default ];
}
```

### B. Local-path usage (no publishing)

Point the input at a checkout on disk:

```nix
{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    workstation-pulse.url = "path:/home/you/workstation-pulse";
  };
}
```

Everything else is identical — `inputs.workstation-pulse.nixosModules.default`
resolves the same module. To build just the package from the repo:

```bash
nix build .#workstation-pulse-agent      # or .#default
nix flake check                          # evaluates package + module
```

#### Note: this repository is a SHA-256 git repository

This repository uses the SHA-256 object format (GitHub creates new repositories
with SHA-256 and does not accept SHA-1 pushes to them). Nix's libgit2 backend
only supports SHA-1 by default (SHA-256 support is experimental and off), so
fetching this repository directly as a flake input fails with:

```
fatal: mismatched algorithms: client sha1; server sha256
error: hash '...' has wrong length for hash algorithm 'sha1'
```

This is a known upstream limitation tracked in
[NixOS/nix#11561](https://github.com/NixOS/nix/issues/11561) (the fix,
[NixOS/nix#16997](https://github.com/NixOS/nix/pull/16997), is still open, so no
released Nix can read a SHA-256 repository).

The repository therefore stays SHA-256 on the remote, and the supported way to
consume it with Nix is to extract the tree into a SHA-1 repository first. The
project's own CI (`.github/workflows/nix-ci.yml`) does exactly this: it fetches
the SHA-256 remote into a temporary SHA-256 repository, then extracts the tree
into a fresh SHA-1 repository that Nix reads. To reproduce that locally:

```bash
# 1. Fetch the SHA-256 remote into a temporary SHA-256 repo
git init --object-format=sha256 /tmp/wp-sha256
git -C /tmp/wp-sha256 remote add origin <repo-url>
git -C /tmp/wp-sha256 fetch --depth=1 origin main

# 2. Extract the tree into a fresh SHA-1 repo that Nix can read
mkdir -p /tmp/wp-sha1 && git -C /tmp/wp-sha256 init -q   # default SHA-1
git -C /tmp/wp-sha256 archive main | tar -x -C /tmp/wp-sha1
cd /tmp/wp-sha1 && git add -A && git commit -m "snapshot" --allow-empty

# 3. Now Nix sees a SHA-1 tree and the flake fetch succeeds
nix flake metadata /tmp/wp-sha1
```

Do **not** attempt to re-create the remote as SHA-1: GitHub rejects a SHA-1 push
to a SHA-256 repository with "the receiving end does not support this
repository's hash algorithm", so the remote must stay SHA-256.

#### Tarball + `https://` input (no local SHA-1 checkout needed)

If you would rather not extract a SHA-1 repo by hand, point the flake input at a
GitHub **tarball** over `https://` and pin it with `flake = false` + a Nix
`sha256` hash. Nix fetches the tarball directly (no libgit2, so the SHA-256
object format is irrelevant) and verifies the tree hash:

```nix
{
  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
    workstation-pulse = {
      url = "https://github.com/<your-fork>/workstation-pulse/archive/refs/heads/main.tar.gz";
      flake = false;          # a plain source tarball, not a flake
    };
  };
}
```

Then import the module from the unpacked tree (the tarball has no `flake.nix`
resolution of its own, so reference the module file inside it):

```nix
{
  imports = [
    (import "${inputs.workstation-pulse}/nix/module.nix")
  ];
  services.workstation-pulse-agent.enable = true;
  services.telemetry-bridge.enable = true;
}
```

On the first `nix flake update` (or when the tarball changes) Nix reports a hash
mismatch and prints the new `sha256`; paste it into the input. This is the same
"pin the exact tree" guarantee the SHA-1 extraction gives, without the two-repo
dance.

### Placing the environment file (the node token)

The per-node token is **never** passed on the command line (argv is
world-readable via `/proc/<pid>/cmdline`). Put it in the environment file the
module reads, mode `0600`:

```bash
sudo mkdir -p /etc/workstation-pulse
sudo install -m 0600 /dev/null /etc/workstation-pulse/agent.env
# then write the file with exactly these keys (values from the collector UI):
#   WP_NODE_TOKEN=<per-node token from the dashboard>
#   WP_CA_BUNDLE=/etc/ssl/certs/workstation-pulse-ca.crt   # for an https origin
sudo chmod 0600 /etc/workstation-pulse/agent.env
```

`WP_NODE_TOKEN` is the token the collector already issued for this node
(**+ Add Node / BMC → host-agent → Rotate token**). The module consumes it; it
does not re-register the node. Rotate the token in the collector, update the
file, and `sudo systemctl restart workstation-pulse-agent`.

### Verify on the host

```bash
sudo systemctl status workstation-pulse-agent
journalctl -u workstation-pulse-agent -f
# push-only: the agent must open NO listening socket
sudo ss -ltnp | grep workstation-pulse-agent   # expect no match
```

The node then reports fresh in the collector within one `interval`. If the
token is wrong the agent logs `REJECTED BY COLLECTOR` and keeps retrying.
