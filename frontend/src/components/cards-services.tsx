import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FileText,
  ListChecks,
  Pin,
  PinOff,
  Radio,
  Search,
  Sliders,
  Terminal,
  X,
} from "lucide-react";

import { BentoCard, CardHeader, CollectorNotice, Sparkline, StatusPill } from "./primitives";
import { bytes, collectorStatusLabel, num, stamp, titleCase } from "../lib/format";
import { pulse, useNodeSlice, useSection } from "../lib/store";
import { api } from "../lib/socket";
import type { LogEntry, ServiceRow, ServicesData } from "../lib/types";

export function ServicesCard({ nodeId, onOpenLogs }: { nodeId: string; onOpenLogs: (unit: string) => void }) {
  const svc = useSection<ServicesData>(nodeId, "services");
  const slice = useNodeSlice(nodeId);
  void slice.version;
  const [filter, setFilter] = useState("");
  const [pinned, setPinned] = useState<string[]>([]);
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    api<{ pinned: string[] }>(`/api/nodes/${nodeId}/services`)
      .then((r) => setPinned(r.pinned ?? []))
      .catch(() => setPinned([]));
  }, [nodeId, slice.snapshot?.ts]);

  const rows = svc.data?.services ?? [];
  const processMode = svc.data?.mode !== "systemd";
  const summary = svc.data?.summary;
  const shown = filter
    ? rows.filter((r) => r.id.toLowerCase().includes(filter.toLowerCase()) || r.name.toLowerCase().includes(filter.toLowerCase()))
    : rows;

  async function togglePin(unit: string) {
    setPending(unit);
    try {
      const res = await api<{ pinned: string[] }>(`/api/nodes/${nodeId}/services/pin`, {
        method: "POST",
        body: JSON.stringify({ unit }),
      });
      setPinned(res.pinned ?? []);
    } finally {
      setPending(null);
    }
  }

  return (
    <BentoCard span="wp-span-12" id="card-services" delay={0.06}>
      <CardHeader
        title="Systemd Services & Live Logs"
        icon={<ListChecks size={17} />}
        kicker={
          svc.status === "ok"
            ? `${svc.data.mode === "systemd" ? "systemctl list-units" : "process table"} · ${summary.total ?? 0} units`
            : "systemctl / journalctl"
        }
        right={
          <StatusPill
            tone={svc.status === "ok" ? (summary.failed ? "warn" : "live") : "idle"}
            text={svc.status === "ok" ? `${summary.active ?? 0} ACTIVE${summary.failed ? ` · ${summary.failed} FAILED` : ""}` : collectorStatusLabel(svc.status, svc.reason)}
            pulse={svc.status === "ok"}
          />
        }
      />

      {svc.status !== "ok" && (
        <CollectorNotice status={svc.status} source={svc.source} message={svc.message} attempted={svc.attempted} reason={svc.reason} />
      )}

      {svc.status === "ok" && (
        <>
          {svc.message && (
            <p className="mb-3 flex items-start gap-2 rounded-[14px] p-3 text-[0.72rem] font-bold neu-inset" style={{ color: "var(--ink-2)" }}>
              <Sliders size={13} className="mt-0.5 shrink-0" style={{ color: "var(--c-warn)" }} />
              {svc.message}
            </p>
          )}

          <div className="mb-3 flex items-center gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-full neu-tile px-3 py-1.5">
              <Search size={13} className="ink-3" />
              <input
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="filter units"
                className="w-full bg-transparent text-[0.78rem] font-bold outline-none"
                style={{ color: "var(--ink)" }}
              />
              {filter && (
                <button onClick={() => setFilter("")} className="ink-3" aria-label="clear filter">
                  <X size={13} />
                </button>
              )}
            </div>
            <span className="label whitespace-nowrap">{shown.length} shown</span>
            {processMode && <span className="label wp-hide-narrow">pinned first</span>}
          </div>

          <div className="space-y-2 pr-1">
            {shown.map((row) => (
              <ServiceRowView
                key={row.id}
                row={row}
                nodeId={nodeId}
                pinnedList={pinned}
                pending={pending === row.id}
                onPin={() => togglePin(row.id)}
                onLogs={() => onOpenLogs(row.id)}
              />
            ))}
            {!shown.length && <p className="label p-3">no units match “{filter}”</p>}
          </div>
        </>
      )}
    </BentoCard>
  );
}

function ServiceRowView({
  row,
  nodeId,
  pinnedList,
  pending,
  onPin,
  onLogs,
}: {
  row: ServiceRow;
  nodeId: string;
  pinnedList: string[];
  pending: boolean;
  onPin: () => void;
  onLogs: () => void;
}) {
  const active = row.active_state === "active" && row.sub_state === "running";
  const failed = row.sub_state === "failed";
  const tone = failed ? "crit" : active ? "ok" : row.active_state === "active" ? "warn" : "idle";
  const series = pulse.series(nodeId, `service.${slug(row.id)}.mem_bytes`);
  const isPinned = row.pinned || pinnedList.includes(row.id);

  return (
    <div
      className={`wp-service-row neu-tile grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 ${
        isPinned ? "is-pinned" : ""
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: `var(--c-${tone})` }} />
          <span className="truncate text-[0.8rem] font-extrabold">{row.id}</span>
        </div>
        <p className="num mt-1 truncate text-[0.65rem] font-bold ink-3">
          {row.active_state}/{row.sub_state}
          {row.main_pid ? ` · pid ${row.main_pid}` : ""}
          {row.memory_bytes ? ` · ${bytes(row.memory_bytes, 1)}` : ""}
          {row.n_restarts ? ` · ${row.n_restarts} restarts` : ""}
          {row.started_at ? ` · ${stamp(row.started_at)}` : ""}
        </p>
        {row.description && <p className="mt-0.5 truncate text-[0.65rem] font-bold" style={{ color: "var(--ink-3)" }}>{row.description}</p>}
      </div>
      <div className="flex items-center gap-2">
        {series.length > 1 && <Sparkline points={series} tone="live" height={26} className="wp-hide-narrow w-20" min={0} />}
        <StatusPill tone={tone} text={row.sub_state} />
        <button
          onClick={onPin}
          disabled={pending}
          title={isPinned ? "unpin service" : "pin service to top"}
          className="neu-btn inline-flex h-8 w-8 items-center justify-center"
          style={{ color: isPinned ? "var(--c-live)" : "var(--ink-3)" }}
        >
          {isPinned ? <PinOff size={13} /> : <Pin size={13} />}
        </button>
        <button
          onClick={onLogs}
          title="stream journalctl logs"
          className="neu-btn inline-flex h-8 w-8 items-center justify-center"
          style={{ color: "var(--c-live)" }}
        >
          <Terminal size={13} />
        </button>
      </div>
    </div>
  );
}

function slug(value: string): string {
  return (value || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
}

/* ------------------------------------------------------------------ *
 * Slide-over editorial log drawer (journalctl -u <unit>)
 * ------------------------------------------------------------------ */
export function LogDrawer({
  nodeId,
  unit,
  onClose,
}: {
  nodeId: string;
  unit: string | null;
  onClose: () => void;
}) {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [status, setStatus] = useState<string>("loading");
  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("");
  const [follow, setFollow] = useState(false);
  const [lines, setLines] = useState(120);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const load = useCallback(async () => {
    if (!unit) return;
    setLoading(true);
    try {
      const res = await api<{ status: string; message: string; attempted: string[]; data: { entries: LogEntry[]; mode: string } }>(
        `/api/nodes/${nodeId}/logs/${encodeURIComponent(unit)}?lines=${lines}`,
      );
      setStatus(res.status);
      setMessage(res.message ?? "");
      setMode(res.data?.mode ?? "");
      setEntries(res.data?.entries ?? []);
    } catch (err) {
      setStatus("error");
      setMessage((err as Error).message);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [nodeId, unit, lines]);

  useEffect(() => {
    setEntries([]);
    setStatus("loading");
    load();
  }, [load]);

  useEffect(() => {
    if (!follow || !unit) return;
    const id = setInterval(load, 4000);
    return () => clearInterval(id);
  }, [follow, unit, load]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (el && follow) el.scrollTop = el.scrollHeight;
  }, [entries, follow]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const visible = query ? entries.filter((e) => e.message.toLowerCase().includes(query.toLowerCase())) : entries;

  return (
    <AnimatePresence>
      {unit && (
        <>
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40"
            style={{ background: "color-mix(in oklab, var(--bg) 62%, transparent)", backdropFilter: "blur(6px)" }}
          />
          <motion.aside
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 120, damping: 22 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-[640px] flex-col p-5"
            style={{ background: "var(--bg)", boxShadow: "-24px 0 60px -30px rgba(0,0,0,.5)" }}
          >
            <div className="neu flex h-full flex-col overflow-hidden p-0">
              <header className="flex items-start justify-between gap-4 p-5 pb-4" style={{ borderBottom: "1px solid var(--hairline)" }}>
                <div className="min-w-0">
                  <p className="label flex items-center gap-1.5">
                    <FileText size={12} /> journalctl · {nodeId}
                  </p>
                  <h2 className="mt-1 truncate text-[1.15rem] font-extrabold">{unit}</h2>
                  <p className="num mt-1 text-[0.68rem] font-bold ink-3">
                    {status === "loading" ? "fetching…" : `${visible.length} lines · mode ${mode || "—"} · ${loading ? "refreshing" : "idle"}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => setFollow((f) => !f)}
                    className="neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]"
                    style={{ color: follow ? "var(--c-live)" : "var(--ink-3)" }}
                  >
                    <Radio size={12} className={follow ? "live-dot" : ""} /> follow
                  </button>
                  <button
                    onClick={load}
                    className="neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem]"
                    style={{ color: "var(--ink-2)" }}
                  >
                    <Refresh />
                    {lines} lines
                  </button>
                  <button onClick={onClose} className="neu-btn inline-flex h-9 w-9 items-center justify-center" aria-label="close drawer">
                    <X size={15} />
                  </button>
                </div>
              </header>

              <div className="flex items-center gap-2 px-5 py-3" style={{ borderBottom: "1px solid var(--hairline)" }}>
                <div className="flex flex-1 items-center gap-2 rounded-full neu-inset px-3 py-1.5">
                  <Search size={13} className="ink-3" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="grep this log"
                    className="w-full bg-transparent text-[0.76rem] font-bold outline-none"
                    style={{ color: "var(--ink)" }}
                  />
                </div>
                <select
                  value={lines}
                  onChange={(e) => setLines(Number(e.target.value))}
                  className="num rounded-full neu-inset px-3 py-1.5 text-[0.7rem] font-extrabold outline-none"
                  style={{ color: "var(--ink-2)" }}
                >
                  {[50, 100, 120, 200, 400, 800].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              {status !== "ok" && status !== "loading" && (
                <p className="mx-5 mt-4 rounded-[14px] p-3 text-[0.75rem] font-bold neu-inset" style={{ color: "var(--c-warn)" }}>
                  {titleCase(status)}: {message || "the collector returned no log lines"}
                </p>
              )}

              <div ref={scrollerRef} className="flex-1 overflow-y-auto px-5 py-4">
                {status === "loading" ? (
                  <div className="space-y-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="h-6 rounded-[10px] neu-inset sweep" />
                    ))}
                  </div>
                ) : visible.length ? (
                  <ol className="space-y-1">
                    {visible.map((e, i) => (
                      <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-[10px] px-2 py-1 hover:neu-tile">
                        <span className="num text-[0.66rem] font-bold" style={{ color: "var(--ink-3)" }}>
                          {e.ts ? String(e.ts).slice(5, 19) : `#${i}`}
                        </span>
                        <span
                          className="whitespace-pre-wrap break-words font-mono text-[0.74rem] font-semibold leading-snug"
                          style={{
                            color:
                              e.level === "error"
                                ? "var(--c-crit)"
                                : e.level === "warn"
                                  ? "var(--c-warn)"
                                  : "var(--ink-2)",
                          }}
                        >
                          {e.message}
                        </span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-[0.78rem] font-bold ink-3">
                    No log lines for {unit}. {message} — on a host with journald (e.g. a host running the
                    agent) this drawer streams real <span className="font-mono">journalctl -u {unit}</span> output.
                  </p>
                )}
              </div>

              <footer className="flex items-center justify-between gap-3 px-5 py-3 text-[0.65rem] font-bold ink-3" style={{ borderTop: "1px solid var(--hairline)" }}>
                <span className="num">
                  {num(entries.length, 0)} lines buffered · follow {follow ? "on (4s)" : "off"}
                </span>
                <span className="num">GET /api/nodes/{nodeId}/logs/{unit}</span>
              </footer>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Refresh() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  );
}
