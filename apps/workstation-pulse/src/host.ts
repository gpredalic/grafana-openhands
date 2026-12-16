/**
 * Canvas Extensions API host API 1 (manifest schema 1 / host API 1).
 * Only the portable surface is used: metadata, registerPage, navigate and
 * agentServer.request. No host internals, no derived origins.
 */
export interface CanvasExtensionHost {
  readonly apiVersion: "1";
  readonly extension: Readonly<{ name: string; version: string; resolvedRef: string | null }>;
  readonly backend: Readonly<{ id: string; kind: "local" | "cloud"; orgId: string | null }>;
  registerPage(
    contributionId: string,
    mount: (context: {
      container: HTMLElement;
      path: string;
      navigate(path: string): void;
    }) => void | (() => void) | Promise<void | (() => void)>,
  ): () => void;
  navigate(path: string): void;
  agentServer: {
    request<T = unknown>(request: {
      method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
      path: string;
      body?: unknown;
      headers?: Record<string, string>;
    }): Promise<T>;
  };
  readonly appBackendView?: { mount(options: { container: HTMLElement }): () => void };
}

/* ------------------------------------------------------------------ *
 * Sidecar (collector service) binding.
 *
 * The App cannot start or discover the Workstation Pulse FastAPI service on
 * its own: host API 1 exposes no origin and this Agent Server does not
 * advertise canvas_app_backend_bridge_v1. The operator therefore supplies the
 * origin once, in the App page; it is stored per backend id, never carries a
 * credential, and the browser connects to it directly (documented, explicitly
 * non-portable deployment capability).
 * ------------------------------------------------------------------ */

export interface SidecarBinding {
  origin: string;
  savedAt: number;
}

export type ProbeState = "unknown" | "probing" | "ready" | "unreachable" | "rejected";

/** Why a probe ended the way it did, as measured — the UI renders words from
 *  this instead of pattern-matching the human-readable `detail`. */
export type ProbeCause =
  | "policy"
  | "origin"
  | "denied"
  | "protocol"
  | "timeout"
  | "tls"
  | "unreachable";

export interface ProbeResult {
  state: ProbeState;
  detail?: string;
  cause?: ProbeCause;
  /** Origin the probe actually attempted, after normalization. */
  origin?: string;
  /** HTTP status when the far end answered with one. */
  httpStatus?: number;
  /** Set when a TLS failure was measured, for display only — never a secret. */
  tlsHint?: string;
  /** What the collector reported about its own coverage, verbatim. */
  coverage?: { configured: number; enabled: number; live: number; silentNodes: string[] };
  info?: {
    status?: string;
    tick_seconds?: number;
    history_seconds?: number;
    clients?: number;
    nodes?: string[];
    collected?: string[];
    coverage?: { configured?: number; enabled?: number; live?: number; silent_nodes?: string[] };
    auth?: { bind?: string; require_node_token?: boolean; nodes_missing_token?: string[] };
  };
}

const STORAGE_KEY = "workstation-pulse.sidecar.v1";

function normalizeOrigin(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(value) ? value : `http://${value}`);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return url.origin;
}

export function readBindings(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function bindingFor(backendId: string): SidecarBinding | null {
  const origin = readBindings()[backendId];
  return origin ? { origin, savedAt: 0 } : null;
}

export function saveBinding(backendId: string, rawOrigin: string): SidecarBinding | null {
  const origin = normalizeOrigin(rawOrigin);
  if (!origin) return null;
  const bindings = readBindings();
  bindings[backendId] = origin;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bindings));
  } catch {
    /* storage unavailable: keep the in-memory binding for this session */
  }
  return { origin, savedAt: Date.now() };
}

export function clearBinding(backendId: string): void {
  const bindings = readBindings();
  delete bindings[backendId];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bindings));
  } catch {
    /* ignore */
  }
}

/**
 * Ports a collector may be listening on. TLS-fronted ports come first: in a
 * production deployment the collector is bound to 127.0.0.1:8090 and is *only*
 * reachable through the TLS proxy or the host bridge, so probing the raw port
 * from the browser is expected to fail there.
 */
export const COLLECTOR_PORTS = [8443, 8543, 8090, 9090];

/**
 * Ports that only ever speak TLS: 8443 is the reverse proxy's default, 8543 the
 * host bridge's published LAN port (8443 is taken by the Incus daemon there).
 * Probing either over http wastes an attempt that cannot succeed.
 */
const TLS_ONLY_PORTS = new Set([8443, 8543]);

/** The TLS-fronted ports only ever speak https; raw ports may speak either. */
function schemesForPort(port: number, secure: boolean): string[] {
  if (TLS_ONLY_PORTS.has(port)) return ["https"];
  // From an https page a cleartext origin is blocked as mixed content, so it is
  // never worth probing: proposing it would only produce a rejection the user
  // cannot act on.
  return secure ? ["https"] : ["http"];
}

/**
 * Origins worth probing, most-likely-first, for a browser on this page.
 * `location.hostname` is the machine the *browser* is on, so it is not a good
 * guess on its own when Canvas is served from elsewhere — hence both the page
 * host and loopback, and an explicit host list for multi-homed workstations.
 * `extraOrigins` lets a caller nominate origins the page itself cannot derive,
 * most importantly the page's own origin (same-origin access needs no CORS, no
 * Private Network Access grant, and no certificate the browser has to trust).
 */
export function candidateOrigins(
  pageProtocol: string,
  pageHostname: string,
  extraHosts: string[] = [],
  ports: number[] = COLLECTOR_PORTS,
  extraOrigins: string[] = [],
): string[] {
  const secure = pageProtocol === "https:";
  const hosts = [...new Set([pageHostname, "localhost", ...extraHosts].filter(Boolean))];
  const out: string[] = [];
  for (const origin of extraOrigins) {
    if (/^https?:\/\//i.test(origin) && !out.includes(origin)) out.push(origin.replace(/\/+$/, ""));
  }
  for (const host of hosts) {
    for (const port of ports) {
      for (const scheme of schemesForPort(port, secure)) {
        const origin = `${scheme}://${host}:${port}`;
        if (!out.includes(origin)) out.push(origin);
      }
    }
  }
  return out;
}

/**
 * The origin this deployment was built for, if any. Compile-time so nothing is
 * hardcoded in the shipped UI: `VITE_WP_ORIGIN=https://<host>:<port> npm run
 * build` (empty by default) preselects that collector, and the operator can
 * still type another origin — a saved binding always wins over this.
 */
export function configuredOrigin(): string | null {
  const raw = String(import.meta.env.VITE_WP_ORIGIN ?? "").trim();
  return raw ? normalizeOrigin(raw) : null;
}

/**
 * Candidate origins to probe from this page, in the order worth trying:
 * the built-in configured origin if the deployment supplied one, then the
 * page's own origin (same-origin needs no CORS, no PNA grant and no extra CA
 * trust), then the derived host/port guesses. Duplicates are dropped by
 * candidateOrigins(), and a scan probes all of them in parallel, so putting
 * same-origin first costs nothing when nothing is mounted there.
 */
export function scanOrigins(): string[] {
  const preferred = [configuredOrigin(), window.location.origin].filter(Boolean) as string[];
  return candidateOrigins(
    window.location.protocol,
    window.location.hostname,
    [],
    COLLECTOR_PORTS,
    preferred,
  );
}

/** Best guess for a first connection when nothing has been saved yet. */
export function defaultOrigin(pageProtocol: string, pageHostname: string): string {
  return configuredOrigin() ?? candidateOrigins(pageProtocol, pageHostname)[0] ?? "http://127.0.0.1:8090";
}

export interface ConnectionPolicyInput {
  pageProtocol: string;
  pageOrigin: string;
  targetOrigin: string;
}

export type PolicyCode = "origin" | "page" | "mixed-content" | "cleartext";

/**
 * Decide whether the browser may reach a collector origin at all, before any
 * request is attempted. WebSockets and fetch are both subject to mixed-content
 * blocking, so an https Canvas page cannot use an http collector — that is the
 * only case where cleartext is genuinely forbidden, and it is the browser's own
 * rule, not ours. When the page itself is http, a remote http collector is
 * acceptable: the page is already cleartext, so there is no mixed content to
 * block and no downgrade to make — the same security level, and the matching
 * ws:// telemetry stream opens just as cleanly as wss:// would from an https
 * page. A non-loopback remote collector is therefore only refused (as cleartext)
 * when the page is https, which the mixed-content branch above already covers.
 * Returns an actionable reason instead of failing silently.
 */
export function connectionPolicy(input: ConnectionPolicyInput): {
  allowed: boolean;
  origin: string;
  code?: PolicyCode;
  reason?: string;
} {
  const origin = normalizeOrigin(input.targetOrigin);
  if (!origin) {
    return { allowed: false, origin: input.targetOrigin, code: "origin", reason: "origin must be an http(s) URL, e.g. http://127.0.0.1:8090" };
  }
  if (!/^https?:$/.test(input.pageProtocol)) {
    return { allowed: false, origin, code: "page", reason: "this page is not served over http(s), so no collector connection can be opened from it." };
  }
  if (input.pageProtocol === "https:" && origin.startsWith("http://")) {
    return {
      allowed: false,
      origin,
      code: "mixed-content",
      reason:
        `mixed content: this page is https but ${origin} is http, and the browser blocks http fetch and ws:// from a secure page. ` +
        "Serve the collector over TLS (`WP_TLS=1 ./run.sh`, or a reverse proxy) and use its https origin, or open Canvas over http on the same machine.",
    };
  }
  // Cleartext remote endpoints are only a problem from a secure page: an https
  // page reaching http is mixed content, already rejected above. From an http
  // page a remote http collector is the same security level as the page itself,
  // so it is allowed (and its ws:// stream is too). This branch therefore only
  // ever fires for an https page, which the mixed-content branch has already
  // caught — it is kept as a guard for any http origin that somehow reaches
  // here from a secure page, and never blocks an http page.
  const hostname = new URL(origin).hostname;
  const loopback = /^(127\.\d+|localhost|\[::1\]|::1|\[::ffff:)/i.test(hostname);
  if (input.pageProtocol === "https:" && origin.startsWith("http://") && !loopback && origin !== input.pageOrigin) {
    return {
      allowed: false,
      origin,
      code: "cleartext",
      reason:
        `${origin} is a remote cleartext endpoint. Run the collector on this machine, or reach it over https ` +
        "(reverse proxy / TLS) so the browser can also open the wss telemetry stream.",
    };
  }
  return { allowed: true, origin };
}

/**
 * Probe the collector service over its documented HTTP surface.
 */
export async function probeSidecar(
  rawOrigin: string,
  signal?: AbortSignal,
): Promise<ProbeResult> {
  const policy = connectionPolicy({
    pageProtocol: location.protocol,
    pageOrigin: location.origin,
    targetOrigin: rawOrigin,
  });
  if (!policy.allowed) {
    return {
      state: "rejected",
      cause: policy.code === "origin" ? "origin" : "policy",
      origin: policy.origin,
      detail: policy.reason,
    };
  }
  const origin = policy.origin;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  signal?.addEventListener("abort", () => controller.abort(), { once: true });
  try {
    const res = await fetch(`${origin}/api/health`, { signal: controller.signal, mode: "cors" });
    if (!res.ok) {
      return {
        state: "unreachable",
        cause: "denied",
        origin,
        httpStatus: res.status,
        detail: `GET /api/health responded ${res.status}`,
      };
    }
    const info = (await res.json().catch(() => ({}))) as ProbeResult["info"];
    if (!info || info.status !== "ok") {
      return {
        state: "unreachable",
        cause: "protocol",
        origin,
        httpStatus: res.status,
        detail: "the service answered but is not reporting status ok.",
      };
    }
    return { state: "ready", info, origin, detail: `${origin}`, coverage: coverageOf(info) };
  } catch (error) {
    const aborted = (error as Error)?.name === "AbortError";
    const onLoopback = /^(127(\.\d+){3}|localhost|\[::1\])$/.test(
      new URL(origin).hostname,
    );
    const hint = aborted
      ? `${origin}/api/health timed out after 4s — the service accepted no response in time.`
      : `the browser could not open a connection to ${origin}.`;
    return {
      state: "unreachable",
      // fetch() reports every transport failure as a bare TypeError, so a
      // rejected TLS handshake cannot be separated from a refused socket from
      // here; the UI says what was measured and lists both readings.
      cause: aborted ? "timeout" : "unreachable",
      origin,
      tlsHint: !aborted && origin.startsWith("https:") ? "tls" : undefined,
      detail: onLoopback
        ? `${hint} 127.0.0.1 in this page means *this browser's* machine, which is not the machine running the collector: start it on the host that serves the dashboard with ./run.sh, or point the origin at that host's address (https, or http on the same machine).`
        : `${hint} start it with ./run.sh (or uvicorn app.main:app --port 8090) and make sure the page is allowed to reach it (https canvas pages cannot load http collectors).`,
    };
  } finally {
    clearTimeout(timeout);
  }
}

/** Verbatim coverage numbers from the collector, when it publishes them. */
function coverageOf(info: NonNullable<ProbeResult["info"]>): ProbeResult["coverage"] | undefined {
  const c = info.coverage;
  if (!c) return undefined;
  return {
    configured: c.configured ?? 0,
    enabled: c.enabled ?? 0,
    live: c.live ?? 0,
    silentNodes: c.silent_nodes ?? [],
  };
}

/* ------------------------------------------------------------------ *
 * Bridge consumed by the mirrored dashboard code.
 *
 * frontend/src/lib/socket.ts is shared byte-for-byte with the standalone SPA.
 * It resolves its transport origin through globalThis.__WP_TRANSPORT__, which
 * only this App sets, and it reads the page title from document <title>, which
 * Canvas owns. Both are handled here so the shared code needs no Canvas
 * knowledge of its own.
 * ------------------------------------------------------------------ */

interface TransportBridge {
  origin: string;
  token: number;
}

let bridge: TransportBridge | null = null;
const tokenListeners = new Set<(token: number) => void>();

function bridgeScope(): Record<string, unknown> {
  return globalThis as unknown as Record<string, unknown>;
}

export function currentTransport(): TransportBridge | null {
  return bridge;
}

export function setTransport(origin: string): void {
  bridge = { origin, token: (bridge?.token ?? 0) + 1 };
  bridgeScope().__WP_TRANSPORT__ = bridge;
  for (const listener of tokenListeners) listener(bridge.token);
}

export function clearTransport(): void {
  bridge = null;
  delete bridgeScope().__WP_TRANSPORT__;
}

export function onTransportToken(listener: (token: number) => void): () => void {
  tokenListeners.add(listener);
  return () => tokenListeners.delete(listener);
}
