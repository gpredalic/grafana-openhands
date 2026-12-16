import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  Cable,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  Lock,
  Moon,
  RefreshCw,
  ScanLine,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Terminal,
  Trash2,
} from "lucide-react";

import Dashboard from "./Dashboard";
import { StatusPill } from "../shared/components/primitives";
import { pulse, useLink } from "../shared/lib/store";
import { applyTheme, configureThemeHost, readStoredTheme, type Theme } from "../shared/lib/theme";
import { ago, num, toneVar } from "../shared/lib/format";
import { api } from "../shared/lib/socket";
import type { NodeConfig } from "../shared/lib/types";
import {
  bindingFor,
  scanOrigins,
  clearBinding,
  connectionPolicy,
  defaultOrigin,
  probeSidecar,
  saveBinding,
  setTransport,
  type CanvasExtensionHost,
  type PolicyCode,
  type ProbeResult,
  type SidecarBinding,
} from "../host";
import {
  explainProbe,
  formatWhen,
  isLoopbackOrigin,
  probeBadge,
  relevantHelp,
  scanStateLabel,
} from "./connectStatus";

const THEME_KEY = "wp-app-theme";

/** Theme + transport plumbing the shared dashboard code expects from its host. */
export function configureAppThemeHost(root: HTMLElement) {
  configureThemeHost({
    apply: (theme) => {
      root.dataset.theme = theme;
      try {
        localStorage.setItem(THEME_KEY, theme);
      } catch {
        /* storage unavailable */
      }
    },
    read: () => {
      try {
        const value = localStorage.getItem(THEME_KEY);
        return value === "light" || value === "dark" ? value : null;
      } catch {
        return null;
      }
    },
  });
  return readStoredTheme();
}

interface PulseAppProps {
  host: CanvasExtensionHost;
  route: string;
  navigate: (path: string) => void;
}

/** How an attempt got its origin — shown in the status region so a measured
 *  result can be traced back to what the operator actually did. */
export type AttemptVia = "saved origin" | "typed origin" | "port scan";

export interface AttemptMeta {
  at: number;
  via: AttemptVia;
  origin: string;
  /** 1-based ordinal when this attempt is one of the automatic retries of a
   *  saved binding; undefined for operator-initiated probes. */
  retry?: number;
  scan?: { origin: string; state: ProbeResult["state"] }[];
}

/** A reload during a collector blip must not dump the operator back into
 *  setup: the saved binding is re-probed on a bounded backoff before the
 *  screen asks for input. Only a saved origin is retried — an origin the
 *  operator just typed and watched fail stays put under their control. */
export const AUTO_RETRY_LIMIT = 3;
const AUTO_RETRY_DELAYS_MS = [2000, 5000, 10000];

export type Connection =
  | { kind: "unknown" }
  | { kind: "probing"; origin: string; attempt: AttemptMeta }
  | { kind: "ready"; binding: SidecarBinding; probe: ProbeResult; attempt: AttemptMeta }
  | { kind: "failed"; origin: string; probe: ProbeResult; attempt: AttemptMeta };

export function PulseApp({ host, route, navigate }: PulseAppProps) {
  const backendId = host.backend.id;
  const [connection, setConnection] = useState<Connection>(() => {
    const binding = bindingFor(backendId);
    return binding
      ? { kind: "probing", origin: binding.origin, attempt: { at: Date.now(), via: "saved origin", origin: binding.origin } }
      : { kind: "unknown" };
  });
  const [autoRetry, setAutoRetry] = useState(0);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const probe = useCallback(
    async (origin: string, via: AttemptVia = "typed origin", retry?: number) => {
      const attempt: AttemptMeta = { at: Date.now(), via, origin, retry };
      setConnection({ kind: "probing", origin, attempt });
      const result = await probeSidecar(origin);
      if (!mounted.current) return;
      if (result.state === "ready") {
        // Bind the transport *before* the live view renders: React runs a
        // child's effects before its parent's, so binding inside LivePulse's
        // effect would leave the dashboard's first REST calls (and the first
        // socket attempt) pointing at the Canvas origin.
        setTransport(origin);
        setConnection({ kind: "ready", binding: { origin, savedAt: Date.now() }, probe: result, attempt });
      } else {
        setConnection({ kind: "failed", origin, probe: result, attempt });
      }
    },
    [],
  );

  // No saved origin: probe the plausible collector/proxy ports in parallel and
  // keep the first that answers, in preference order (proxy https first). This
  // is what makes a production install (loopback collector + :8443 proxy) work
  // without the user having to know the port.
  const discover = useCallback(async () => {
    const candidates = scanOrigins();
    const attempt: AttemptMeta = { at: Date.now(), via: "port scan", origin: candidates[0] };
    setConnection({ kind: "probing", origin: candidates[0], attempt });
    const results = await Promise.all(candidates.map(async (origin) => ({ origin, probe: await probeSidecar(origin) })));
    if (!mounted.current) return;
    const scan = results.map((r) => ({ origin: r.origin, state: r.probe.state }));
    const hit = results.find((r) => r.probe.state === "ready");
    if (hit) {
      setTransport(hit.origin);
      setConnection({ kind: "ready", binding: { origin: hit.origin, savedAt: Date.now() }, probe: hit.probe, attempt: { ...attempt, origin: hit.origin, scan } });
    } else {
      const first = results[0];
      setConnection({
        kind: "failed",
        origin: candidates[0],
        probe: first?.probe ?? { state: "unreachable", cause: "unreachable", detail: "no collector answered" },
        attempt: { ...attempt, scan },
      });
    }
  }, []);

  useEffect(() => {
    const binding = bindingFor(backendId);
    if (!binding) {
      void discover();
      return;
    }
    void probe(binding.origin, "saved origin");
  }, [backendId, probe, discover]);

  // Retry a failed saved binding on the bounded backoff above, and stop asking
  // the operator to click Connect while the collector is merely restarting.
  useEffect(() => {
    if (connection.kind !== "failed" || connection.attempt.via !== "saved origin") return;
    if (autoRetry >= AUTO_RETRY_LIMIT) return;
    const origin = connection.origin;
    const timer = setTimeout(() => {
      const retry = autoRetry + 1;
      setAutoRetry(retry);
      void probe(origin, "saved origin", retry);
    }, AUTO_RETRY_DELAYS_MS[autoRetry]);
    return () => clearTimeout(timer);
  }, [connection, autoRetry, probe]);

  if (connection.kind === "ready") {
    return (
      <LivePulse
        host={host}
        route={route}
        navigate={navigate}
        binding={connection.binding}
        probe={connection.probe}
        onRecheck={() => void probe(connection.binding.origin)}
        onDisconnect={() => {
          clearBinding(backendId);
          setConnection({ kind: "unknown" });
        }}
      />
    );
  }

  return (
    <ConnectPanel
      host={host}
      connection={connection}
      onProbe={(origin) => {
        setAutoRetry(0);
        void probe(origin, "typed origin");
      }}
      onScan={() => {
        setAutoRetry(0);
        void discover();
      }}
      onSave={(origin) => {
        setAutoRetry(0);
        const saved = saveBinding(backendId, origin);
        if (saved) void probe(saved.origin, "typed origin");
      }}
    />
  );
}

/* ------------------------------------------------------------------ *
 * Live view: transport bound to the collector service, dashboard mounted.
 * Separate component so the telemetry socket hook is unconditional.
 * ------------------------------------------------------------------ */
function LivePulse({
  host,
  route,
  navigate,
  binding,
  probe,
  onRecheck,
  onDisconnect,
}: {
  host: CanvasExtensionHost;
  route: string;
  navigate: (path: string) => void;
  binding: SidecarBinding;
  probe: ProbeResult;
  onRecheck: () => void;
  onDisconnect: () => void;
}) {
  const [nodes, setNodes] = useState<NodeConfig[]>([]);
  // null until the registry has actually been read: "no nodes" is only a
  // finding once the collector has answered.
  const [nodesRead, setNodesRead] = useState(false);

  // Bind transport for the shared dashboard code before it mounts. A discovered
  // origin is persisted here too, otherwise discovery would re-scan on reload.
  useEffect(() => {
    if (!bindingFor(host.backend.id)) saveBinding(host.backend.id, binding.origin);
    setTransport(binding.origin);
    return () => pulse.stopStalenessTimer();
  }, [binding.origin, host.backend.id]);

  useEffect(() => {
    let cancelled = false;
    setNodesRead(false);
    api<{ nodes: NodeConfig[] }>("/api/nodes")
      .then((res) => {
        if (cancelled) return;
        setNodes(res.nodes);
        setNodesRead(true);
      })
      .catch(() => {
        if (cancelled) return;
        setNodes([]);
        setNodesRead(true);
      });
    return () => {
      cancelled = true;
    };
  }, [binding.origin]);

  // The stream, not the probe, is what the dashboard is drawing from: report
  // its measured state so a dropped socket is never shown as "live".
  const link = useLink();
  const streamTone = link.status === "open" ? "live" : link.status === "reconnecting" ? "warn" : "idle";
  // An open socket that has not delivered a tick yet is not "streaming": say so.
  const streamText =
    link.status !== "open"
      ? `stream ${link.status}`
      : link.lastTickAt
        ? `streaming · ${ago(link.lastTickAt)}`
        : "stream open · no frame yet";
  // Prefer what the stream reported last; fall back to the probe's health read.
  const coverage =
    link.coverage ??
    (probe.info?.coverage
      ? {
          enabled: probe.info.coverage.enabled ?? 0,
          live: probe.info.coverage.live ?? 0,
        }
      : null);

  // Enabled nodes the collector refuses because no agent token is set. These are
  // the ones that need wiring (ai-dev, vibe-workspace): the collector answers
  // 403 "node has no agent token" and the dashboard shows UNAUTHORIZED per tile.
  // Surface the fix once, fleet-wide, so an operator does not have to open each
  // node modal to find the token button.
  const needsWiring = nodes.filter(
    (n) => n.enabled && !n.agent_token_set && !n.has_agent_token,
  );

  const pageBase = `/extensions/${host.extension.name}${routeBase(host)}`;
  const segments = route.split("/").filter(Boolean);
  const routeKnown =
    segments.length === 0 ||
    nodes.some((n) => n.id === segments[0]) ||
    nodes.length === 0;

  /* The agent-token wiring notice belongs on the Pipeline & Setup tab, not
     above the dashboard chrome: it is setup state, and the dashboard shell
     does not know what a Canvas host needs. The Dashboard renders it inside
     that tab via the `onboarding` prop. */
  const onboarding = needsWiring.length > 0 ? (
    <div className="px-5 pt-4">
      <div className="wp-empty-note flex flex-col gap-2">
        <p className="flex items-start gap-2">
          <ShieldAlert size={13} className="inline" />
          {needsWiring.length} enabled node{needsWiring.length === 1 ? "" : "s"} have no agent token, so the
          collector refuses them with <span className="num">403</span> and the fleet shows
          <span className="num">UNAUTHORIZED</span>.
        </p>
        <ul className="ml-3 space-y-1">
          {needsWiring.map((n) => (
            <li key={n.id} className="flex items-start gap-2">
              <button
                onClick={() => navigate(`${pageBase}/${n.id}`)}
                className="underline num font-extrabold"
                style={{ color: "var(--c-warn)" }}
              >
                {n.name}
              </button>
              <span className="num text-[0.64rem] font-bold ink-3">
                {n.host || "local"} · {n.mode}
              </span>
            </li>
          ))}
        </ul>
        <p className="ml-3">
          Open a node, then <span className="font-extrabold">Rotate token</span> under
          <span className="font-extrabold">+ Add Node / BMC</span>, and set
          <span className="font-mono">WP_NODE_TOKEN</span> on that host's agent (never as
          <span className="font-mono">--token</span>).
        </p>
      </div>
    </div>
  ) : null;

  return (
    <>
      <div className="wp-ribbon">
        <span
          className="inline-flex items-center gap-2 text-[0.68rem] font-extrabold uppercase tracking-[0.14em]"
          style={{ color: "var(--c-live)" }}
        >
          <Cable size={13} /> collector service
        </span>
        <span className="num text-[0.72rem] font-bold" style={{ color: "var(--ink-2)" }}>
          {binding.origin}
        </span>
        <StatusPill
          tone={probe.state === "ready" ? "live" : "warn"}
          text={`${nodes.length || probe.info?.nodes?.length || 0} nodes`}
        />
        <StatusPill
          tone={streamTone}
          text={streamText}
          pulse={link.status === "open"}
        />
        {coverage && (
          <StatusPill
            tone={coverage.live ? "ok" : "warn"}
            text={`${coverage.live}/${coverage.enabled} reporting`}
          />
        )}
        <span className="num text-[0.68rem] font-bold" style={{ color: "var(--ink-3)" }}>
          tick {num(link.tickSeconds ?? probe.info?.tick_seconds ?? 1.5, 2)}s · ring{" "}
          {Math.round((link.historySeconds ?? probe.info?.history_seconds ?? 1800) / 60)}m
        </span>

        <div className="ml-auto flex items-center gap-2">
          <button onClick={onRecheck} className="neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]" style={{ color: "var(--c-live)" }}>
            <RefreshCw size={12} /> recheck
          </button>
          <button onClick={() => navigate(pageBase)} className="neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]" style={{ color: "var(--ink-2)" }}>
            <Server size={12} /> fleet
          </button>
          <button onClick={onDisconnect} className="neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]" style={{ color: "var(--c-crit)" }}>
            <Trash2 size={12} /> forget
          </button>
        </div>
      </div>

      {nodesRead && nodes.length === 0 && (
        <div className="px-5 pt-4">
          <p className="wp-empty-note">
            <ShieldCheck size={13} className="inline" /> the collector at{" "}
            <span className="num">{binding.origin}</span> is answering, but no node is registered on it yet —
            there is nothing to stream. Register one under “+ Add Node / BMC”, or point a host agent at it.
          </p>
        </div>
      )}



      {!routeKnown && (
        <div className="px-5 pt-4">
          <p className="wp-probe-error">
            <ShieldAlert size={13} className="inline" /> unknown route{" "}
            <span className="num">/{route}</span> — no node with that id.{" "}
            <button onClick={() => navigate(pageBase)} className="underline">
              back to the fleet
            </button>
          </p>
        </div>
      )}

      <Dashboard focusNodeId={route.split("/")[0] || null} onboarding={onboarding} />
    </>
  );
}

const PAGE_PATH = "/pulse";

function routeBase(_host: CanvasExtensionHost): string {
  return PAGE_PATH;
}

/* ------------------------------------------------------------------ *
 * Onboarding: connection setup, measured connection status and
 * progressively-disclosed troubleshooting — three separate regions.
 *
 * Every word in the status region comes from a probe this component was
 * actually handed; nothing here guesses at a connection state.
 * ------------------------------------------------------------------ */
interface ConnectPanelProps {
  host: CanvasExtensionHost;
  connection: Connection;
  onProbe: (origin: string) => void;
  onScan: () => void;
  onSave: (origin: string) => void;
}

export function ConnectPanel({ host, connection, onProbe, onScan, onSave }: ConnectPanelProps) {
  const stored = bindingFor(host.backend.id);
  const initial =
    connection.kind === "probing" || connection.kind === "failed"
      ? connection.origin
      : (stored?.origin ?? defaultOrigin(window.location.protocol, window.location.hostname));
  const [origin, setOrigin] = useState(initial);
  const [theme, setTheme] = useState<Theme>(() => readStoredTheme());
  // The placeholder is a collector-shaped guess, not this page's own URL: scan
  // may try the page origin, but pasting the Canvas address here would be a
  // dead end unless the collector is mounted under it.
  const suggestedOrigin = defaultOrigin(window.location.protocol, window.location.hostname);

  const probing = connection.kind === "probing";
  const probe =
    connection.kind === "failed" || connection.kind === "ready" ? connection.probe : null;
  const attempt = connection.kind === "unknown" ? null : connection.attempt;
  const attemptedOrigin =
    connection.kind === "ready"
      ? connection.binding.origin
      : connection.kind === "probing" || connection.kind === "failed"
        ? connection.origin
        : null;
  const badge = probeBadge(probe);
  // Check the locally typed value against the same policy the probe applies, so
  // a browser-level block can be named before any request is attempted.
  const gate = connectionPolicy({
    pageProtocol: window.location.protocol,
    pageOrigin: window.location.origin,
    targetOrigin: origin,
  });
  const explained = probe ? explainProbe(probe) : null;
  const relevant = relevantHelp(probe, origin, gate.code);
  const candidates = scanOrigins();

  return (
    <div className="wp-connect">
      <header className="wp-connect-head">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-tile neu-tile"
          style={{ color: "var(--c-live)" }}
        >
          <Activity size={18} />
        </span>
        <div className="min-w-0">
          <h2 className="wp-connect-title">Connect Workstation Pulse</h2>
          <p className="mt-1 text-[0.74rem] font-bold" style={{ color: "var(--ink-2)" }}>
            Name the collector service. Every number on the dashboard streams from it —
            nothing is drawn, and nothing is invented, until one answers.
          </p>
        </div>
        <button
          onClick={() => {
            const next: Theme = theme === "dark" ? "light" : "dark";
            setTheme(next);
            applyTheme(next);
          }}
          title="toggle theme"
          aria-label={`switch to the ${theme === "dark" ? "light" : "dark"} theme`}
          className="neu-btn wp-theme-toggle inline-flex h-9 w-9 shrink-0 items-center justify-center"
        >
          {theme === "dark"
            ? <Sun size={14} style={{ color: "var(--c-warn)" }} />
            : <Moon size={14} style={{ color: "var(--c-live)" }} />}
        </button>
      </header>

      <div className="wp-connect-grid">
        {/* ---- 01 · setup ---- */}
        <section className="neu wp-connect-card" aria-labelledby="wp-setup-title">
          <SectionHead id="wp-setup-title" step="01" icon={<Cable size={13} />} title="Connection setup" />

          <label className="label mt-4 block" htmlFor="wp-origin">
            collector origin
          </label>
          <input
            id="wp-origin"
            className="neu-field num mt-1.5 text-[0.85rem]"
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSave(origin);
            }}
            placeholder={suggestedOrigin}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="none"
            inputMode="url"
            aria-invalid={!gate.allowed}
            aria-describedby="wp-origin-hint"
          />
          <p
            className="mt-1.5 text-[0.7rem] font-bold"
            id="wp-origin-hint"
            style={{ color: gate.allowed ? "var(--ink-3)" : "var(--c-warn)" }}
          >
            {originHint(gate, origin)}
          </p>

          <div className="wp-actions">
            <button
              onClick={() => onSave(origin)}
              disabled={probing || !gate.allowed}
              title={gate.allowed ? "save this origin and connect" : (gate.reason ?? "origin not usable from this page")}
              className="neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-[0.75rem]"
              style={{ color: "var(--c-live)" }}
            >
              <Cable size={13} /> connect
            </button>
            <button
              onClick={() => onProbe(origin)}
              disabled={probing || !gate.allowed}
              title={gate.allowed ? "probe this origin without saving it" : (gate.reason ?? "origin not usable from this page")}
              className="neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-[0.75rem]"
              style={{ color: "var(--ink-2)" }}
            >
              <RefreshCw size={13} className={probing ? "spin-slow" : undefined} /> test
            </button>
            <button
              onClick={onScan}
              disabled={probing}
              className="neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-[0.75rem]"
              style={{ color: "var(--ink-2)" }}
              title={`probe ${candidates.length} likely origins instead of typing one`}
            >
              <ScanLine size={13} /> scan
            </button>
          </div>

          <p className="mt-3 text-[0.66rem] font-bold" style={{ color: "var(--ink-3)" }}>
            {stored ? (
              <>
                saved for this backend (<span className="num">{host.backend.kind}</span>) in this browser only.{" "}
                <button onClick={() => setOrigin(stored.origin)} className="underline">
                  reuse saved origin
                </button>
              </>
            ) : (
              <>
                the App stores no credential — only the origin, per backend id (
                <span className="num">{host.backend.kind}</span>), in this browser.
              </>
            )}
          </p>
        </section>

        {/* ---- 02 · status: what was tried, when, and what was measured ---- */}
        <section className="neu wp-connect-card" aria-labelledby="wp-status-title">
          <SectionHead
            id="wp-status-title"
            step="02"
            icon={<ShieldCheck size={13} />}
            title="Connection status"
            right={<StatusPill tone={badge.tone} text={badge.label} pulse={probing} />}
          />

          <dl className="wp-status-list">
            <StatusRow label="tried">
              {attemptedOrigin ? (
                <span className="num break-all">{attemptedOrigin}</span>
              ) : (
                <span className="ink-3">nothing yet</span>
              )}
            </StatusRow>
            <StatusRow label="how">
              {attempt ? (
                <>
                  {attempt.via}
                  {attempt.retry
                    ? ` · automatic retry ${attempt.retry}/${AUTO_RETRY_LIMIT}`
                    : ""}
                  {attempt.scan ? <span className="ink-3"> · {attempt.scan.length} origins probed</span> : null}
                </>
              ) : (
                <span className="ink-3">—</span>
              )}
            </StatusRow>
            <StatusRow label="when">
              {attempt ? (
                <span className="num">
                  {formatWhen(attempt.at)}
                  {probing ? "" : ` · ${ago(attempt.at / 1000)}`}
                </span>
              ) : (
                <span className="ink-3">—</span>
              )}
            </StatusRow>
            <StatusRow label="measured">
              {connection.kind === "unknown" ? (
                <span className="ink-3">no probe has run since this page opened</span>
              ) : probing ? (
                <span style={{ color: "var(--c-live)" }}>GET /api/health …</span>
              ) : (
                <span style={{ color: toneVar[badge.tone] }}>{explained?.headline}</span>
              )}
            </StatusRow>
            {probe?.httpStatus !== undefined && (
              <StatusRow label="http">
                <span className="num">{probe.httpStatus}</span>
              </StatusRow>
            )}
          </dl>

          {explained && probe?.state === "ready" && explained.notes.length > 0 && (
            <ul className="wp-status-notes">
              {explained.notes.map((note, i) => (
                <li key={i}>{note}</li>
              ))}
            </ul>
          )}

          {attempt?.scan && (
            <details className="wp-details">
              <summary>
                <ChevronDown size={12} />
                <span>what the scan measured</span>
              </summary>
              <ul className="wp-scan-list">
                {attempt.scan.map((row) => (
                  <li key={row.origin}>
                    <span className="num truncate">{row.origin}</span>
                    <span className={row.state === "ready" ? "ink-ok" : row.state === "rejected" ? "ink-warn" : "ink-3"}>
                      {scanStateLabel(row.state)}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          )}

          {explained?.action && (
            <p className="wp-next-step">
              <span className="label">next step</span>
              <span>{explained.action}</span>
            </p>
          )}
        </section>
      </div>

      {/* ---- 03 · troubleshooting: concise, contextual, collapsed by default ---- */}
      <section className="neu-tile wp-connect-help" aria-labelledby="wp-help-title">
        <SectionHead id="wp-help-title" step="03" icon={<CircleHelp size={13} />} title="Troubleshooting" />
        <div className="wp-help-grid">
          {explained && probe?.state !== "ready" && (
            <HelpItem
              key={`${probe?.cause ?? ""}:${probe?.httpStatus ?? ""}`}
              id="failure"
              icon={<ShieldAlert size={12} />}
              title={failureHelpTitle(probe)}
              open={relevant.has("mixed") || relevant.has("loopback") || relevant.has("bridge")}
            >
              {explained.notes.map((note, i) => (
                <p className="mt-1.5" key={i}>
                  {note}
                </p>
              ))}
            </HelpItem>
          )}
          <HelpItem id="loopback" icon={<Server size={12} />} title="127.0.0.1 is the browser's machine" relevant={relevant.has("loopback")}>
            <p>
              A failed loopback probe says nothing about the collector host: in this page{" "}
              <span className="num">127.0.0.1</span> is the machine rendering Canvas. Run the collector where the
              browser is, or enter that host's own address.
            </p>
          </HelpItem>
          <HelpItem
            id="mixed"
            icon={<ShieldAlert size={12} />}
            title="https page cannot reach an http collector"
            relevant={relevant.has("mixed")}
          >
            <p>
              From an <span className="num">https</span> page the browser blocks <span className="num">http://</span>{" "}
              fetches and <span className="num">ws://</span> sockets outright, so a cleartext collector can never
              stream here. Serve it over TLS (<span className="num">WP_TLS=1 ./run.sh</span>) or reach it through the
              TLS bridge, and enter that https origin.
            </p>
          </HelpItem>
          <HelpItem
            id="bridge"
            icon={<Lock size={12} />}
            title="Reaching a collector across the LAN (https / wss)"
            relevant={relevant.has("bridge")}
          >
            <p>
              Enter the bridge origin — <span className="num">https://&lt;lan-ip&gt;:&lt;port&gt;</span> or its DNS
              name. The App derives the websocket scheme from it, so <span className="num">wss://</span> carries
              telemetry on the same origin as REST; no address is baked into the App.
            </p>
            <p className="mt-1.5">
              The certificate still has to verify: trust the bridge's local CA in this browser, and an IP literal only
              matches if the bridge was installed knowing that address — otherwise the handshake has no name to select.
              A rejected handshake and a closed socket look identical to the browser, so retest after trusting the CA.
            </p>
          </HelpItem>
          <HelpItem id="cert" icon={<Lock size={12} />} title="This browser does not trust the bridge CA" relevant={relevant.has("cert")}>
            <p>
              A local TLS front end signs with its own CA, so the name can be correct and the browser still
              refuses. Nothing in the App can fix that, and it will not try: no verification bypass, no
              cleartext fallback. Import the CA into this browser and retest.
            </p>
            <pre className="num">{`# where the root lives (rootless install, on the collector host)
~/.local/share/workstation-pulse/ca/workstation-pulse-ca.crt

# Debian/Ubuntu system store (Chrome on Linux reads it)
sudo cp workstation-pulse-ca.crt /usr/local/share/ca-certificates/ && sudo update-ca-certificates

# or per-user for Firefox: Settings > Privacy > Certificates > Authorities > Import`}</pre>
            <p className="mt-1.5">
              A hostname the certificate does not name is a different fault: the front end must be installed
              knowing the exact address you type. Tailscale Serve (or any real CA) avoids the import entirely.
            </p>
          </HelpItem>
          <HelpItem id="guard" icon={<Lock size={12} />} title="401 / 403 / 503 from the collector" relevant={relevant.has("guard")}>
            <p>
              Reading the dashboard does not need a credential. If a route refuses, the admin token is pasted once per
              tab in the dashboard under “+ Add Node / BMC” and travels only as an{" "}
              <span className="num">X-Admin-Token</span> header — never in a URL, and never on this screen. A 503 means
              the collector is bound to a network interface with <span className="num">WP_ADMIN_TOKEN</span> unset,
              which is fixed on the server, not here.
            </p>
          </HelpItem>
          <HelpItem
            id="scan"
            icon={<Search size={12} />}
            title={`What “scan” probes (${candidates.length} origins)`}
            relevant={relevant.has("scan")}
          >
            <ul className="wp-scan-candidates">
              {candidates.map((c) => (
                <li key={c}>
                  <span className="num">{c}</span>
                </li>
              ))}
            </ul>
            <p className="mt-1.5">
              This page's own origin first — mounting the collector there removes CORS, the Private
              Network Access preflight and the extra CA in one go — then this page's host and
              localhost across the ports a collector or its TLS bridge may listen on. An https page
              only ever gets https candidates, because a cleartext one could never connect.
            </p>
          </HelpItem>
          <HelpItem id="start" icon={<Terminal size={12} />} title="Start the collector" relevant={relevant.has("start")}>
            <pre className="num">{`cd <repo>/workstation-pulse\n./run.sh            # build + serve on :8090`}</pre>
            <p className="mt-1.5">
              or <span className="num">cd backend &amp;&amp; uvicorn app.main:app --port 8090</span>.
            </p>
          </HelpItem>
          <HelpItem id="agent" icon={<Terminal size={12} />} title="Telemetry from another machine" relevant={relevant.has("agent")}>
            <pre className="num">{`sudo ./deploy/install.sh   # TLS bridge + systemd services
python3 backend/agent/host-agent.py \\
  --node-id my-workstation \\
  --server ${origin} --no-serve   # token via WP_NODE_TOKEN, never --token`}</pre>
            <p className="mt-1.5">
              <span className="num">deploy/workstation-pulse-agent.service</span> is the systemd unit; host agents
              present the per-node token created under “+ Add Node / BMC”.
            </p>
          </HelpItem>
          <HelpItem id="why" icon={<ExternalLink size={12} />} title="How this App connects" relevant={relevant.has("why")}>
            <p>
              Workstation Pulse is a Sidecar-backed App. The Canvas Extensions API host (API 1) exposes authenticated
              Agent Server requests, but this Agent Server does not advertise the managed-backend bridge (
              <span className="num">canvas_app_backend_bridge_v1</span>), so the App cannot run or proxy the collector
              for you. The browser opens the WebSocket and REST connection directly to the origin above — an explicitly
              deployment-specific capability, not portable host API 1 behaviour.
            </p>
            <p className="mt-2">
              The same dashboard is available standalone at the service origin:{" "}
              {gate.allowed ? (
                <a className="inline-flex items-center gap-1 underline" href={gate.origin} target="_blank" rel="noreferrer">
                  <ExternalLink size={12} />
                  <span className="num break-all">{gate.origin}</span>
                </a>
              ) : (
                <span className="num ink-3">no usable origin typed</span>
              )}
            </p>
          </HelpItem>
        </div>
      </section>
    </div>
  );
}

function SectionHead({
  id,
  step,
  icon,
  title,
  right,
}: {
  id: string;
  step: string;
  icon: React.ReactNode;
  title: string;
  right?: React.ReactNode;
}) {
  return (
    <div className="wp-section-head">
      <span className="wp-section-step num">{step}</span>
      <span style={{ color: "var(--c-live)" }}>{icon}</span>
      <h3 id={id} className="card-title">
        {title}
      </h3>
      {right}
    </div>
  );
}

function StatusRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="wp-status-row">
      <dt className="label">{label}</dt>
      <dd className="text-[0.74rem] font-bold" style={{ color: "var(--ink)" }}>
        {children}
      </dd>
    </div>
  );
}

function HelpItem({
  id,
  icon,
  title,
  open,
  relevant,
  children,
}: {
  id: string;
  icon: React.ReactNode;
  title: string;
  open?: boolean;
  /** Highlight (not expand) the entries this measurement implicates. */
  relevant?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details
      className={`wp-help-item${relevant ? " is-relevant" : ""}`}
      id={`wp-help-${id}`}
      open={open}
    >
      <summary>
        <ChevronDown size={12} />
        <span style={{ color: "var(--ink-2)" }}>{icon}</span>
        <span>{title}</span>
      </summary>
      <div className="wp-help-body">{children}</div>
    </details>
  );
}

function originHint(gate: { allowed: boolean; origin: string; code?: PolicyCode }, typed: string): string {
  if (!gate.allowed) {
    switch (gate.code) {
      case "mixed-content":
        return "this page is https — the browser blocks an http origin, so use the TLS bridge origin";
      case "cleartext":
        return "a remote collector needs an https origin, or the wss telemetry stream cannot open either";
      case "page":
        return "this page is not served over http(s), so no collector can be reached from it";
      default:
        return typed.trim()
          ? "an origin is scheme://host[:port], e.g. https://workstation:8443"
          : "enter the collector origin, or use scan";
    }
  }
  if (isLoopbackOrigin(gate.origin)) {
    return "loopback is this browser's own machine — point elsewhere for a collector that runs on another host";
  }
  // The hint must match what the browser can actually do from this page. An
  // http origin is only reachable from an http page (the cleartext listener),
  // and its telemetry then streams over ws://, not wss:// — so do not promise a
  // TLS bridge or wss here.
  return gate.origin.startsWith("https:")
    ? "https origins reach the collector through the TLS bridge, and stream telemetry over wss"
    : "this page is http, so the collector's http origin and its ws:// telemetry stream are both reachable";
}

function failureHelpTitle(probe: ProbeResult | null): string {
  switch (probe?.cause) {
    case "denied":
      return `The collector refused: HTTP ${probe.httpStatus ?? "?"}`;
    case "policy":
      return "The browser blocked this origin";
    case "timeout":
      return "The connection opened, the service never answered";
    case "tls":
      return "The TLS handshake failed";
    case "protocol":
      return "It answered, but not as a collector";
    case "origin":
      return "That origin cannot be used";
    default:
      return "Nothing answered on that origin";
  }
}
