# Workstation Pulse — agent notes

Real-time workstation/BMC/Incus observability dashboard. FastAPI backend + React/Vite
frontend served from one process on **:8090** (`run.sh` builds `frontend/` and serves `dist/`).

## Run / verify

- Backend: `cd backend && python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8090`
- Frontend dev: `cd frontend && npx vite --port 5199 --host 127.0.0.1` (proxies API/WS to :8090)
- Typecheck: `cd frontend && npx tsc -p tsconfig.app.json --noEmit`
- Agent on a remote host: `python3 backend/agent/host-agent.py --node-id <id> --server http://<dash>:8090 --port 8091 --interval 1.5`
- Backend tests: `cd backend && python3 -m unittest discover -s tests -t .` — 361 tests, all
  passing. No pytest in this env — use unittest. Run them with a clean env: an exported
  `WP_ADMIN_TOKEN` arms `require_admin` and an exported `WP_LAN_IP`/`WP_ACCESS_LOG` gets
  inherited by the installer subprocesses the deploy tests run, so use
  `env -u WP_ADMIN_TOKEN -u WP_LAN_IP -u WP_ACCESS_LOG …`. `WP_CADDY_BIN` points the deploy
  tests at a specific Caddy; with no caddy binary at all, 3 tests skip.
- Proxy behaviour: `scripts/proxy-e2e.sh` (health, POST forwarding, auth matrix, log secrecy in
  the access log *and* the process log, WSS+backfill). Needs `--token` or `--rotate-token` for the
  auth checks; it never rotates implicitly. Pass `--process-log <path>` to check that sink too.
- Host bridge, end to end: `./deploy/host-bridge/verify-bridge.sh` starts a real relay + Caddy +
  collector and checks connectivity, TLS identity, the auth matrix, both log sinks, live wss
  frames, the guards, restart recovery and a container address move (31 checks). Use `--origin
  <url> --ca <root.crt>` to check a running stack without starting one; it refuses to run if a
  port it needs is already taken.
- Installer re-runs: `backend/tests/test_installer_rerun.py` (runs `install-user.sh` twice in a
  throwaway HOME on allocated free ports; skips when no caddy binary).
- Python environment and Caddy version compatibility: `backend/tests/test_deploy_venv.py`,
  `backend/tests/test_deploy_caddy_compat.py`.

## Telemetry contract (read before touching cards)

Every section payload is `{status, source, message, attempted[], data}` where `status` is
`ok | unavailable | error | stale`. `unavailable` additionally carries a `reason` —
`tool_missing | endpoint_unreachable | not_configured | no_data_yet` — because one word covers
four different operator problems and "TOOL MISSING" for a host that is simply offline sends
people to `apt install` on a machine nobody can reach. `CollectorResult.as_dict()` infers the
reason from the message (`failure_reason`) but an explicit `reason=` always wins, and the
schedulers' synthesized snapshots (`_poll_unavailable`, `_ssh_unreachable_snapshot`,
agent-push-no-data) set `endpoint_unreachable` / `no_data_yet` explicitly. The UI must route
status text through `collectorStatusLabel(status, reason)`, tone through `healthFromStatus`,
and headings through `collectorNoticeHeading` — never `status.toUpperCase()` or bare
`titleCase(status)`. `unauthorized` (rejected node token) is its own status: warn-toned.
Liveness: `_node_is_live()` requires a frame newer than 2×TICK_SECONDS **and** at least one
`ok|stale` section, so an all-`unavailable` frame is *not* coverage.
The **real agent** always emits `ipv4`/`ipv6` as arrays,
uppercase instance `status`, and numeric `snapshots` — but any agent/fixture can violate that.

Frontend rule: **never** call array/string methods on payload fields without a guard
(`(inst.ipv6 ?? []).slice()`, `(inst.status ?? "UNKNOWN").toUpperCase()`), and never interpolate
summary numbers without `?? 0`. `num()` in `src/lib/format.ts` rejects non-finite values so
`Infinity`/`NaN` render as `—`. Cards are wrapped in `CardBoundary` (`components/error-boundary.tsx`)
so a schema surprise degrades one card instead of blanking the page.

## Gotchas

- `store.forget()` only clears snapshots+series. Deleting a node must also call
  `agenthub.drop()` and pop `_runtime_status`, otherwise stale telemetry keeps streaming to
  `/ws/telemetry` clients. `tick()` self-heals by pruning nodes absent from the registry.
- Services collector falls back to the live process table when systemd is not PID 1; the unit
  `id` must **not** gain a `.service` suffix unless a cgroup unit was actually resolved.
- Missing hardware tools are reported as gaps (`lm-sensors not installed`, `nvidia-smi not
  installed; GPU present`) — never fabricate values; zero-filled gauges read as fake telemetry.
- Node ids double as storage keys: renaming via the modal creates a new id, so history restarts.
- GPU counters need `nvidia-smi`/NVML on the machine that owns the devices; run the host-agent there.

## Cadence, back-off and coverage (measure before claiming a fix)

- The advertised refresh (`TICK_SECONDS`) is only honest if it is *measured*. `_tick_stats`
  carries `deadline_interval_seconds` (start-to-start, which includes broadcast and scheduler
  drift), `deadline_slack_seconds` (`TICK_DRIFT_SECONDS`), `overrun_ticks` (ticks that missed
  that deadline) and `slow_ticks` (collection alone >2× interval). `tick_overruns` in
  `/api/health` is the deadline counter — the old collection-based meaning under-reported,
  because a slipping schedule never incremented it.
- Network-bound nodes must fan out. `tick()` splits `local` (sequential, so subprocess load
  cannot multiply) from `agent_poll`/`agent_push`/`ssh` (gathered) **and** overlaps those two
  groups; awaiting them in sequence measured 4.5s for a nominal 1.5s tick.
- Every unreachable path backs off with a *doubling window that decays to a cap across
  consecutive failures* (BMC/poll/ssh). The trap: a black-hole host passes the TCP probe, pays
  the read timeout, and if the window resets on each full attempt it costs ~2.9s of every 20s
  forever (server p99 4.10s, overruns 3→12 in 240s). Carry the previous window through the
  attempt; test in `tests/test_poll_backoff_decay.py`.
- ssh-mode nodes are gated by one TCP probe + one `uname -n` round trip (`_ssh_gate`). Without
  it, `collect_system`/`collect_thermals`/`collect_gpus` ran locally and returned status `ok`
  with the **collector's own** hardware for a dead remote host.
- Coverage is per-client and scoped to enabled rows: `coverage.enabled` counts enabled nodes
  that have a snapshot, `live` counts those whose frame is live, `silent_nodes` are the real
  gaps. A paused node and a never-seen node are not gaps. `_tick_payload(client, nodes)` takes
  registry rows, not a count — pass `nodes`, not `len(nodes)`/`total`.
- Verification commands, in this container: `WP_HOST=… ./run.sh` then a 60s WS probe of
  `/ws/telemetry` for gap p50/p95/max plus per-section `status`/`reason`, and
  `curl /api/health` for the counters. Latest run: 41 frames, p50 1.501s, p95 1.537s, max 1.804s,
  0 gaps >2s, 1 overrun (the first tick, which pays cold-start subprocess latency), coverage
  `enabled 3 / live 1`, silent `ai-dev`, `vibe-workspace` (`endpoint_unreachable` on all
  sections, hosts not yet running an agent).

## Canvas App (`apps/workstation-pulse`)

The dashboard is also an OpenHands **App for Agent Canvas**: one page at `/pulse`, built from
`frontend/src/{components,lib,styles}` mirrored into `src/shared/` by `scripts/sync-shared.mjs`
(`npm run build` fails on drift — run `npm run sync` after editing shared files).

- `npm run build` = sync → check-sync → tsc ×2 → vite lib build → **publish `extension.js` at the
  package root**. The manifest `entrypoint` is resolved relative to the installed package dir, so
  the generated file must exist there and must NOT be gitignored (only `dist/` is ignored).
  Install before building = installing a stale bundle.
- Bundle must be one self-contained browser ESM file: no bare imports, no sibling assets, no
  source maps, and **no `require(`/`module.exports` tokens** — the server-side validator rejects
  CommonJS in an entrypoint. framer-motion does `require("@emotion/is-prop-" + "valid")` at
  module scope; `scripts/vite-strip-peer-require.ts` (enforce: pre) rewrites that to a declared
  throwing stub, and the same file's `verifyPureEsm()` (enforce: **post**) is what actually sees
  minified output. A `pre` hook's `renderChunk` sees pre-minify code — put final-chunk assertions
  in a `post` plugin or they silently pass.
- `process.env.NODE_ENV` must be `define`d in `vite.config.ts`: React dev builds reference it and
  a browser ESM module has no `process`.
- No managed backend: Agent Server v1.68 lacks `canvas_app_backend_bridge_v1` and returns
  `app_backend_ingress_url: null`, so the manifest has no `backend` block and the App uses the
  manual-Sidecar pattern (browser → `http://127.0.0.1:8090` over `/ws/telemetry` + REST).
  Origin binding lives in browser storage keyed by backend id (`src/host.ts`).
- Network policy is in `src/host.ts:connectionPolicy()` and unit-tested: https page + http
  collector = rejected (mixed content blocks `fetch` *and* `ws://`); cleartext http collector
  allowed only for loopback/same-origin. Do not weaken this to "just try it" — the failure is
  opaque in devtools.
- Onboarding UI (`src/app/PulseApp.tsx:ConnectPanel`) is three regions — setup (origin +
  connect/test/scan), status (what was tried/how/when/measured), troubleshooting (collapsed
  `details` per cause). `src/app/connectStatus.ts` turns a `ProbeResult` into words; it reads
  `cause`/`httpStatus`/`coverage`, never re-derives state from prose, and never claims a cause
  the probe could not measure (fetch cannot distinguish a refused TLS handshake from a closed
  socket — say both). Keep new status copy there, not inline in JSX.
  Theme: `shared/styles/tokens.css` scopes `[data-theme]` under `.wp-root`, so `configureAppThemeHost()`
  must paint the `.wp-root` shell — painting the `.wp-app` wrapper makes every theme switch a no-op.
- Origin choice, in `src/host.ts`: `scanOrigins()` = configured origin (`VITE_WP_ORIGIN`,
  compile-time, empty in the shared build — never hardcode a LAN address), then **this page's
  own origin** (same-origin needs no CORS, no PNA grant, no extra CA), then the derived
  host/port guesses. `candidateOrigins()` takes that list as `extraOrigins`. Same-origin is not
  mounted in this deployment (`GET <canvas-origin>/api/health` -> 404), so today the App connects
  cross-origin; making it same-origin is a proxy change, not an App change.
- Transport must be bound in the **parent** before `LivePulse` renders (`setTransport(origin)`
  inside the probe/discover handlers, not in a `LivePulse` effect): React runs a child's effects
  first, so binding in the child leaves the dashboard's first `/api/nodes` pointed at the page
  origin and the registry reads empty. Regression test: "binds the transport before the
  dashboard's own requests".
- The live view reports the **stream**, not the probe: `streaming · <age>`, `stream open · no
  frame yet`, `stream reconnecting` (from `useLink()`). Never reuse the probe's success as a
  stream state. `pulse.reset()` clears `coverage` too — a stale "1/3 reporting" surviving onto a
  new collector is an unmeasured claim.
- Persistence: the saved binding is auto-retried on load (`AUTO_RETRY_LIMIT` 3, delays 2/5/10 s,
  labelled "automatic retry n/3"), but only for a *saved* origin — a typed origin the operator
  just watched fail is left under their control. No secret is persisted: reads
  (`/api/health`, `/api/nodes`, `/ws/telemetry`) are unauthenticated, so reload persistence needs
  none; `X-Admin-Token` stays in sessionStorage.
- `COLLECTOR_PORTS` (scan candidates) must stay in sync with the deployed TLS ports: 8443
  (`deploy/install*.sh` default proxy) and 8543 (`deploy/host-bridge` published LAN port) are both
  probed as https only; `candidateOrigins()` puts TLS-fronted ports before cleartext :8090. If the
  bridge port default changes, change `TLS_ONLY_PORTS` here too — a scan that misses it reads to the
  operator as "nothing listens there".
- Verify: `npm run check` (official validator), `npm test` (vitest+jsdom host double: activate
  contract, mount/dispose teardown of DOM + store timer + injected `<style data-wp-style>`),
  then install/enable over the agent-server API and load the bundle through Blob import in a
  real browser. `frontend/ && npm run build` must stay clean — the App shares its code.

## Browser reachability (read before debugging "cannot reach the collector")

`access-control-allow-origin: *` is necessary but **not sufficient** for a browser client:

1. **Private Network Access.** Chrome blocks fetches from a secure page to a loopback/LAN
   service unless the preflight answers `Access-Control-Allow-Private-Network: true`. That is
   `allow_private_network=True` on `CORSMiddleware` in `app/main.py` (Starlette ≥ 0.47). Without
   it the UI shows a bare network error and the failure *looks* like CORS.
2. **Insecure WebSocket.** An https page can never open `ws://` — no server header can fix that.
   Use `WP_TLS=1 ./run.sh` (self-signed, SANs = localhost/127.0.0.1/every global IPv4) so the
   App origin is `https://…:8090` and the stream is `wss://`.
3. **Namespace.** The sandbox/VM's `127.0.0.1` is not the user's browser's `127.0.0.1`; `/projects`
   here is a ZFS mount of the `vibe-workspace` Incus container, so a collector started in this
   sandbox is *not* reachable from the user's machine at all. It binds loopback by default, so even
   the container IP (`172.17.0.X`) does not answer — `run.sh` says so and points remote clients at
   the TLS proxy instead. To reach it from outside, either run the proxy (§5 of README) or
   deliberately set `WP_HOST=0.0.0.0` and accept the exposure.

Security posture (as shipped): the collector binds **127.0.0.1 only** (`WP_HOST` default) and
`WP_REQUIRE_NODE_TOKEN=1` is the default, so an unknown host can neither inject telemetry via
`/api/agent/push` nor read BMC credentials out of `/api/agent/config`. A tokenless node's
sections come back `status: "unauthorized"` (warn tone + fix-in-message in the UI) rather than
silent failure. Network exposure is the TLS proxy's job, never the collector's.

If `allow_origins=["*"]` + PNA is ever combined with a non-loopback bind *and* token enforcement
turned off, any page the user opens could drive Incus start/stop on the host. That combination is
the one to refuse.

`run.sh` is `set -u`: inside a heredoc, an undefined `$var` aborts the whole command
(heredoc expansion happens on the read line), so never write an indented terminator `EOF` —
the summary block uses `printf` for exactly this reason.

The same trap bites interactively here: a multi-line heredoc pasted into the tool's shell can
desync (tabs get stripped, the terminator never matches) and leaves the session parked at a
continuation prompt, where `C-c`/`C-d` do not recover it — use the file tool to write such a
file, or `reset=true` on the terminal tool to get a clean session.

## Reverse proxy (deploy/reverse-proxy/) — gotchas already paid for

- **Caddy access logs leak the node bearer token.** The default `format console` record dumps the
  whole request-header map, and Caddy auto-redacts only `Cookie`/`Authorization` — a custom
  `X-Node-Token` is written in clear. Fix is the `format filter` encoder: `request>headers delete`
  plus `request>uri query { delete token }` (legacy `?token=` auth still works, just isn't logged).
  Do not use `request>uri query hash` as a redaction shortcut — an empty hash renders as `""` and
  makes logs misleading. Verify by grepping the log for the token value, not just for "token"
  (`Access-Control-Allow-Headers` legitimately contains the word).
- **…and the site's `log` block does not cover every logger.** A request whose `Host` header
  matches no site is logged by Caddy's **default** logger (stderr → journal / `proxy.log`), and
  that one had no filter: measured 2026-12-12, a push with `Host: <unserved address>` wrote the
  raw `X-Node-Token` to the process log while every access-log check passed. The Caddyfile now
  carries the same `format filter` in a global `log { }` block (keep it on stderr — routing
  failures must stay visible in `journalctl -u caddy`). Guards: `test_proxy_log_scrubbing.py`
  (asserts on the *adapted JSON*, so a comment cannot satisfy it), `verify-bridge.sh` §4b and
  `scripts/proxy-e2e.sh --process-log`. Remove the global block and the e2e checks fail — verified.
- **The filter syntax has a minimum Caddy version; a distro package may be older.** The flat
  shorthand `format filter { request>headers delete }` parses only on Caddy ≥ 2.8 — 2.6.2
  (Ubuntu 24.04 / Debian 13's package) aborts with `unrecognized subdirective request>headers`,
  because its `FilterEncoder.UnmarshalCaddyfile` accepts only `wrap` and `fields`. And 2.6.2 has
  no default wrapped encoder, so the *portable* block must state it:
  `format filter { wrap json fields { request>headers delete … } }`. Without `wrap` the file
  still passes `caddy adapt` on 2.6.2 and only fails at `caddy validate`/run with
  `missing "wrap" (must specify an underlying encoder)` — so `adapt` alone never proves a config
  runs. Measured on real 2.9.1 and 2.6.2-12+deb13u1 binaries: the portable form gives byte-identical
  logging JSON apart from `writer.mode` (2.6.2's FileWriter has no `mode` subdirective and drops
  the block silently — hence the file lands at the process umask, which is why `UMask=0077` in the
  units and `umask 077` in `stack-user.sh` matter). Both releases then write 0 token values / 0
  header maps, and the same config with the global block removed writes 2 / 1.
  `deploy/lib/caddy-compat.sh`'s `wp_caddy_gate "$CB" "$Caddyfile"` is what enforces this: it reads
  the binary's version and asserts the scrubbing on the adapted JSON of the config about to run,
  and every path that starts Caddy (`install.sh`, `install-user.sh`, `stack-user.sh`,
  `verify-bridge.sh`) calls it after `validate` and refuses to start the proxy on failure. Never
  let a proxy start unscrubbed to "keep it running". Guards: `test_deploy_caddy_compat.py`.
- **Automatic HTTPS redirects make Caddy bind :80, and a rootless proxy cannot.** Every
  site here is on an explicit high port, yet Caddy's automatic HTTPS still adds a redirect
  server on **port 80** for the names it manages. Measured with the real Debian/Ubuntu 2.6.2
  binary as uid 10001: the process logs `enabling automatic HTTP->HTTPS redirects` +
  `server running "name":"remaining_auto_https_redirects"` and the pid owns a `:80` entry in
  `/proc/net/tcp6` (`…:0050`). This sandbox escapes the failure only because
  `net.ipv4.ip_unprivileged_port_start` is 0; on Ubuntu 24.04 it is 1024, so the bind returns
  EACCES and — because the bind happens while the **whole http app loads** — the TLS listener
  never comes up either. Observed fatal line, with EADDRINUSE standing in for EACCES:
  `Error: loading initial config: loading new config: http app module: start: listening on
  :80: listen tcp :80: bind: address already in use` → `https://…:8543` reads as "000" while
  the collector is fine. Fix: `auto_https disable_redirects` in the global options.
  **Do not** use `auto_https off` (it also stops the local CA issuing our certs — asserted by
  `test_cert_automation_survives_the_redirect_being_disabled`), and do not grant
  `CAP_NET_BIND_SERVICE`/`setcap`: the user units set `NoNewPrivileges=true`, so a
  privileged proxy is neither possible nor intended. `wp_caddy_gate` now refuses any adapted
  config whose servers leave redirects on or listen on `:80`, so a start path cannot drift
  back; the root install's documented opt-out is `WP_ALLOW_PORT80_REDIRECTS=1` (its Caddy
  runs as the distro `caddy.service`, which does carry the capability). Guards:
  `test_deploy_caddy_compat.py::TestRootlessProxyNeverBindsPort80` and
  `…::TestPort80BindFailureIsFatal` (the latter includes a control case proving the unfixed
  config starts when :80 *is* free, so the failure really is the bind).
- **`sed "s#^\(#\)\?…#…#"` is not a valid s command.** The pattern contains the delimiter, so
  sed stops at the third `#`: `sed: -e expression #1, char 36: unknown option to 's'`. Because
  `install-user.sh` runs with `set -uo pipefail` and **no `-e`**, the installer printed the
  error and carried on: the proxy unit kept the template's `#Environment=WP_LAN_IP=…` comment
  while the generated Caddyfile and the issued certificate had this run's address — so
  `https://<lan-ip>:<port>` failed name verification with nothing in the output pointing at
  the cause. Rule for these installers: never put the s-delimiter inside the pattern
  (use `\{0,1\}` / `|` delimiters), escape `\`, `&` and the delimiter in any interpolated
  *value*, and assert the rendered line afterwards instead of trusting sed's exit status.
  Guards: `test_installer_rerun.py::TestUnitLanIpSed` (real addresses, adversarial values
  `10/34`, `a&b`, `1.2.3.4#x`, `x|y`, spaces; the "line an earlier run deleted is restored
  under `[Service]`, not appended to a later section"; and `systemd-analyze verify` of the
  rendered unit with the paths it names created).
- **A running Caddy holds its config in memory; there is no reload.** The shipped Caddyfile
  sets `admin off` (so a second Caddy cannot fight the first over :2019), so editing the file —
  or pulling a fix — changes nothing until the proxy restarts, and `systemctl --user start` /
  `stack-user.sh start proxy` on a running proxy are no-ops. Detected by comparing the Caddyfile's
  mtime against the proxy *process* start time (`/proc/<pid>` mtime *is* the start time; pid from
  `MainPID` or `$STATE/proxy.pid`), which covers both runtimes with no bookkeeping file. Measured
  on a live stack: 2 filter blocks on disk, 0 in effect, raw `X-Node-Token` still in the process
  log; after the auto-restart: 0. Related trap: never gate such a check on `cmd | grep -q` inside
  a `set -o pipefail` script — grep -q exits at the first match, the writer dies of SIGPIPE, and
  the pipeline status is 141, so the condition is silently always-false.
- **`install-user.sh` must inherit its own recorded state.** A bare re-run used to rewrite
  `stack.env` from built-in defaults (8443/8090) while the generated Caddyfile and the running
  proxy stayed on the operator's ports, and dropped `WP_CADDY_BIN` — after which the next run
  could not find caddy and installed the collector only. Inheritance is per-value and only when
  the current value is still the default, so an explicit flag still wins. Same class as the
  `cp -a` DB overwrite: an install quietly discarding operator state.
- **Never `cp -a` the backend tree on install.** `backend/data/` holds the SQLite DB (node tokens,
  BMC passwords) and `backend/certs/` a TLS key — gitignored, so a checkout that has been run
  locally carries live-looking copies. `cp -a` overwrote the installed DB with the developer's.
  Both installers now copy via `tar --exclude=./data --exclude=./certs --exclude=__pycache__`.
  Guarded by `test_deploy_consistency.TestInstallCarriesNoRuntimeState` (executes the installers'
  own copy statements).
- **User-unit paths must be paths the installer creates.** `deploy/user/workstation-pulse.service`
  used `WorkingDirectory=$PREFIX/collector/backend` and `WP_FRONTEND_DIST=$PREFIX/collector/
  frontend/dist` — a layout no installer ever produced (the tree is `$PREFIX/backend`), so
  `systemctl --user start workstation-pulse` failed on chdir before uvicorn could bind and
  `Restart=always` flapped it, while the nohup fallback (which cd's into `$PREFIX/backend`
  itself) worked. Guarded structurally by
  `test_deploy_consistency.TestUserUnitsMatchTheInstalledLayout`, which derives the created
  directories from the installer text.
- **`incus list -c 4 --format=csv` has no `static:`/`dynamic:` markers.** The IPV4 cell is
  `"<address> (<network>)"` per address inside one quoted field (verified in cmd/incus/list.go,
  `ip4ColumnData`). Grepping for `(static` never matches, so discovery silently fell back to
  "first address printed" — on a two-network container that can be an unroutable one. Both the
  installer and the refresh timer now enumerate all addresses and prefer one the host can
  actually connect to (a TCP connect to the proxy port; refused/reset still counts as routed).
  Guarded by `test_host_bridge.IncusAddressDiscovery`. The site
  address decides whether a connection *arriving on that local address* is served at all;
  `default_sni` selects the certificate only when the ClientHello has no SNI **and** the arrival
  address is not itself a site name. Measured matrix (Caddy 2.9.1) is in README
  'IP-literal origins'. Consequence for the bridge: `--upstream 127.0.0.1:<port>` can never work
  for an IP-literal origin, because `127.0.0.1:8443` *is* a site address.
- **`deploy/install.sh` must copy `frontend/dist` into `$PREFIX`.** `WP_FRONTEND_DIST` defaults to
  `<BASE_DIR.parent>/frontend/dist`, so an install that copies only `backend/` yields a working API
  on a 404 dashboard. The script now fails fast if the build is missing.
- **Caddy's local CA is not trusted by just copying it to `/etc/ssl/certs`** — the hash symlink must
  be regenerated (`update-ca-certificates` / `trust anchor --store`). `install.sh` exports to
  `/etc/ssl/certs/workstation-pulse-ca.crt`; the agent unit's `WP_CA_BUNDLE` must point at that same
  path (they drifted once).
- **No `/telemetry.json` route exists on the collector** — hitting it returns the SPA shell (200,
  `text/html`). The proxy fronts the collector only; an `agent_poll` node's `:8091` is reached
  directly over LAN. Across a network use `agent_push`.
- **Proxy the upstream as loopback http, never `https://<ip>:8443`** — certificate verification
  fails on SNI and you get a 502 that looks like an app bug.
- nginx variant is **syntax-reviewed only** (no nginx in the dev container, and dpkg is locked —
  cannot be installed here). The Caddyfile is the one exercised end-to-end.
- The dev container has a working Caddy at `/tmp/caddy` (v2.9.1) for validating the shipped
  Caddyfile: rewrite `/var/log/caddy/...` to a writable path first, else `caddy validate` fails on
  `mkdir /var/log/caddy: permission denied` (not a config error).
- A real **2.6.2** binary is obtainable here without root: `apt-get download caddy`
  (candidate `2.6.2-12+deb13u1` from the snapshot repo) then `dpkg-deb -x <deb> root`
  → `root/usr/bin/caddy`. Use it as `WP_CADDY_BIN=/path/to/2.6.2/caddy` to prove the
  config is not 2.9.1-only. Set `WP_CADDY_262_BIN` too and
  `test_deploy_caddy_compat.py` runs its cross-version comparisons for real instead of
  skipping them.
- Caddy opens its access log on the **first record it writes**, and the log core syncs
  about once a second: a harness that reads the path straight after its first request can
  see nothing. Requests dialled through the host bridge carry the *published* port in
  `Host`, so they never reach the site's access logger at all — `verify-bridge.sh` §4 now
  sends one site-matching `Host:` request (with `--http1.1`, since HTTP/2 takes
  `:authority` from the URL) before checking that sink.

## Rootless deployment (deploy/install-user.sh, stack-user.sh, deploy/user/)

Same stack, no sudo, nothing outside `$HOME`. Verified live in this dev container:
`https://localhost:8543/api/health` → 200 with CA verification (hostname/localhost/127.0.0.1),
`wss://…/ws/telemetry` backfill for 3 nodes, token matrix 200/403/200, a `--no-serve` agent
accepted (`/api/health → agent_pushes: ["ai-dev"]`), and `/etc`, `/var/log/caddy`, `/var/lib`
left untouched.

- **`$USER` is not exported** — it is a login-shell convenience. Under `set -u`, cron/systemd/
  `env -i` shells abort on `$USER`. Use `${USER:-$(id -un)}`.
- **A backgrounded subshell inherits the script's stdout.** `start_collector` originally did
  `( … ) &`, which made the installer hang when its output was piped (the pipe stayed open until
  uvicorn exited). Detach: `setsid cmd >log 2>&1 </dev/null &`.
- **`spawn name log "$@"` re-splits arguments.** To pass a working directory, use
  `bash -c '…"$1"…' _ "$dir"` — a double-quoted `"$1"` inside the outer string expands in the
  wrong shell (empty), and `env -C` is GNU-only (breaks on macOS/busybox).
- **A `stack.env` read with `set -a; . file` *overrides* explicitly passed env vars.**
  `WP_NODE_ID=ai-dev ./deploy/stack-user.sh start agent` silently got the recorded hostname.
  Config files are defaults: only export keys that are still unset.
- **Ports must be propagated to every layer.** `--collector-port` rewrote nothing before: the unit
  kept binding 8090 and both proxy configs kept pointing at `127.0.0.1:8090`, so the proxy fronted
  a *different* collector with a different SQLite DB and rejected valid node tokens with
  "invalid node token" — indistinguishable from an auth bug. `backend/tests/test_deploy_consistency.py`
  now guards unit↔Caddyfile↔nginx↔installer agreement.
- **Token capture must be in the same shell invocation as the push test.** `POST /api/nodes/<id>/token`
  *rotates* the token, so a value captured in an earlier command is stale and every push 403s.
- **The collector runs in a venv; the system interpreter is not an option on Ubuntu 24.04 /
  Debian 12.** A bare `pip install` — and `pip install --user`, which is what everyone reaches
  for in a rootless install — is refused with `error: externally-managed-environment` (PEP 668;
  pip's `check_externally_managed()` looks for `EXTERNALLY-MANAGED` next to the stdlib and only
  exempts a running venv). So `deploy/lib/venv.sh` builds `$PREFIX/venv` from
  `backend/requirements.txt`, records the interpreter in `stack.env` as `WP_PYTHON`, and the
  installers rewrite the collector unit's `ExecStart` to it. Reproduced here with a symlink-farm
  stdlib + marker: `pip install --user psutil` → refused; the same install inside
  `python3 -m venv` → exit 0. `--break-system-packages` is not used.
  Related traps already paid for:
  * `ExecStart` needs an **absolute** interpreter — systemd does no PATH lookup, and a recorded
    bare `python3` also breaks `stack-user.sh`;
  * a unit naming an interpreter that does not exist fails at *start* (`Failed at step EXEC`) and
    `Restart=always` flaps it, while `stack-user.sh` keeps working — same split-runtime class as
    the old wrong `WorkingDirectory`. `install.sh` now localises `/opt/workstation-pulse` for
    `--prefix` and both installers assert the rendered `ExecStart` + `WorkingDirectory` exist;
  * `--system-site-packages` keeps the historical "the host already has the packages" behaviour
    (pip then treats host packages as satisfied — measured: the installed venv reused
    `/usr/local/lib` and `~/.local/lib` and contained only pip). `WP_VENV_ISOLATED=1` gives a
    hermetic venv that carries its own copy of all seven requirements;
  * **`host-agent.py` must stay stdlib-only** and its units keep `/usr/bin/env python3`;
    `run.sh agent` deliberately skips the dependency step. `test_deploy_venv.py` pins all of this
    and reproduces HEAD's failure against the stand-in interpreter.
- **`caddy trust` cannot work rootless here**: it needs the admin API, which the shipped Caddyfile
  sets to `admin off` (so a second Caddy cannot fight the first over `:2019`), and it writes system
  trust stores. Instead `install-user.sh` copies the CA to
  `~/.local/share/workstation-pulse/ca/workstation-pulse-ca.crt` (public `root.crt` only — the key
  never leaves the Caddy state dir) and prints per-browser import commands. `certutil` is absent in
  this container, so the NSS import is documented, not executed.
- **Config files are defaults, never overrides — for *every* one of them.** `stack.env`,
  `agent.env` and `$CONF/env` are all sourced with "apply only if still unset". A hard
  `set -a; . file` let a stale recorded `WP_NODE_TOKEN` beat an explicit one, so the agent
  403'd forever while both sides looked healthy. `test_config_precedence` spawns the agent
  through `stack-user.sh` and reads `/proc/<pid>/environ` to pin the precedence.
- **Unreachable sub-nodes used to serialise the refresh.** Each `agent_poll` fetch carries its
  own timeout, so when they ran one after another, two hanging hosts turned the advertised 1.5s
  tick into 9s. `tick()` fans the `agent_poll` fetches out (local/push nodes stay sequential),
  making the cost the slowest node rather than the sum — still 4.5s with dead hosts, so
  `/api/health` also reports the measured `tick_duration_seconds` and `tick_overruns`.
- **`stack-user.sh start` no-ops when the target is already running** — it does not pick up new
  env/config. After rotating a token: `stop agent` then `start agent`.
- **`rsync` is not installed in this container.** Re-syncing the installed rootless copy needs
  `cp -a backend/app/. ~/.local/share/workstation-pulse/backend/app/`; a silently failed copy
  leaves the *old* code running and every subsequent test proves nothing.
- **Caddy state follows `XDG_DATA_HOME`** (verified): CA + issued certs land under
  `$XDG_DATA_HOME/caddy/pki/…`, autosave under `caddy/streams.cfg`-adjacent paths. Access log path
  is the `{$WP_ACCESS_LOG:…}` placeholder, so the same Caddyfile serves system and rootless installs.
- **No user manager here, and that is not fixable from inside**: PID 1 is `tini`, so
  `systemctl --user` has no bus and `loginctl enable-linger` answers "System has not been booted
  with systemd as init system". `stack-user.sh` therefore has a `nohup` + pid-file fallback and
  *states* that it is not a boot mechanism. User units still render + verify: substitute `%h`,
  then `systemd-analyze verify` (it validates load-time syntax; a refused `ProtectSystem=`/
  `PrivateTmp=` fails at *start*, so those stay commented in the user units).
- **User units use the real `host-agent.py` variable names**: `WP_SERVER`, `WP_NODE_ID`,
  `WP_NODE_TOKEN`, `WP_CA_BUNDLE`, `WP_INSECURE`, `WP_AGENT_INTERVAL`, `WP_AGENT_PORT`,
  `WP_AGENT_HOST`, `WP_BMC_*`, `WP_REDFISH_*`, `WP_PIN`. There is no `WP_COLLECTOR_URL`,
  `WP_MODE`, or `WP_INSECURE_TLS` — inventing them silently disables auth or TLS verification.
  Template unit instances take the node id from `%i` (`workstation-pulse-agent@ai-dev`).
- **Rootless is not root-invisible**: journal/Incus collectors need `systemd-journal`/incus group
  membership, so those cards report `unavailable`. `sensors`, `nvidia-smi`, `zpool`,
  `ipmitool -I lanplus` all work unprivileged. Ports <1024 remain out of reach.
- **`--agent-only` must not rewrite `stack.env` ports** — on a host that already has a collector
  install that silently resets them to defaults and `status` then probes the wrong ports.
- **A node agent token is a bearer credential for BMC secrets.** `GET /api/agent/config` returns
  the stored `bmc_password`/`redfish_password` to whoever presents that node's token, so token
  handling *is* credential handling — protect tokens like `deploy/stack.env`.
- **Secrets never round-trip: blank ≠ cleared.** On `PUT /api/nodes/{id}`, an empty or omitted
  `bmc_password`/`redfish_password`/`agent_token` keeps the stored value (the UI cannot read them,
  so it must not accidentally wipe them). Only an explicit `null` clears one — the modal's
  "clear stored value". Blank-vs-null matters after a password rotation or when decommissioning a
  node, otherwise the stale credential keeps being handed to agents. `db.upsert_node` encodes this;
  `test_agent_auth.SecretUpdateSemantics` pins it.
- **The SQLite registry file contains those passwords**, so it must be `0600` on every launch path:
  systemd units set `UMask=0077`, `deploy/stack-user.sh` runs under `umask 077`, and
  `db.init_db()` chmods the DB plus `-journal`/`-wal`/`-shm` siblings at startup so a bare
  `./run.sh`/`nohup` start cannot leave it world-readable. Note the installer *copies* `backend/`
  into `~/.local/share/workstation-pulse/backend` — testing a backend change requires re-running
  `install-user.sh`, not just restarting the stack.

## Testing entry points

- `./run.sh test` runs backend unittests **and** the Canvas App vitest suite.
- Backend tests must stay hermetic: `WP_DB_PATH` to a throwaway SQLite file, and `TestClient(app)`
  entered as a **context manager** — FastAPI lifespan creates the schema, so `with`-less clients
  fail with `no such table: nodes`. `tearDownModule()` removes the temp DB.
- Shared frontend code is mirrored into the App: `npm run sync` then `npm run check-sync`
  (15 files) must report `0 changed`. Edit `frontend/src/lib|components/**` and run sync —
  never hand-edit `apps/workstation-pulse/src/shared/**`.
- WebSocket frame shape: `{type, ts, data}` — the payload is nested under **`data`**. `hello.data`
  has `{window, tick_seconds, history_seconds, nodes, backfill}`; `backfill[nid]` has
  `{snapshot, points, summary}` (**`points`**, not `series`). `tick.data` has
  `{snapshots, series, nodes, clients, tick_seconds, history_seconds}`. Reading a top-level
  `payload.series` silently yields `undefined` and looks like a broken stream.
