import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Activity,
  Check,
  ChevronDown,
  LayoutGrid,
  Moon,
  Plus,
  RefreshCw,
  Server,
  ShieldAlert,
  Sun,
  Wifi,
  WifiOff,
} from "lucide-react";

import { SystemCard, ThermalsCard, ZfsStorageCard } from "../shared/components/cards-host";
import { BmcHealthCard, GpuFarmCard } from "../shared/components/cards-gpu-bmc";
import { IncusFooter, IncusSection } from "../shared/components/cards-incus";
import { LogDrawer, ServicesCard } from "../shared/components/cards-services";
import { NodeModal } from "../shared/components/node-modal";
import { CardBoundary } from "../shared/components/error-boundary";
import {
  BentoCard,
  LinearBar,
  ScrollRootContext,
  StatusPill,
  TabBar,
  TabPane,
  useScrollRoot,
} from "../shared/components/primitives";
import { api, useTelemetrySocket } from "../shared/lib/socket";
import { applyTheme, readStoredTheme } from "../shared/lib/theme";
import { ago, bytes, collectorStatusLabel, healthFromStatus, num } from "../shared/lib/format";
import { pulse, useFleetHealth, useHealth, useLink, useNodeSlice, useSetWindow, useSection } from "../shared/lib/store";
import { AlertCenter } from "../shared/components/alert-center";
import type { FleetCoverage, NodeConfig, NodeSnapshot, SectionKey, SystemData, GpuData, IncusData } from "../shared/lib/types";

/* Ranges the collector will actually serve: anything up to history_seconds is
   full rate (1.5s), beyond that it comes from the downsampled ring. The UI
   labels which one you are looking at rather than silently decimating. */
const WINDOWS = [
  { label: "5m", seconds: 300 },
  { label: "15m", seconds: 900 },
  { label: "30m", seconds: 1800 },
  { label: "1h", seconds: 3600 },
  { label: "6h", seconds: 21600 },
  { label: "24h", seconds: 86400 },
];

const SECTION_ORDER: SectionKey[] = ["system", "thermals", "gpus", "bmc", "incus", "services"];

/* ------------------------------------------------------------------ *
 * Tabs — the view layer.
 *
 *   Each tab is a *selection of cards*, not a page. The WebSocket
 *   subscription and the history buffers live above this (see App), so
 *   switching a tab swaps which cards render and touches nothing else:
 *   the socket key (nodeIds|windowSeconds) never changes, the store is
 *   never reset, and the 1.5s stream keeps feeding the cards that are
 *   not currently on screen.
 * ------------------------------------------------------------------ */
type TabId = "overview" | "gpus" | "containers" | "pipeline";

/* The card set each tab shows. Deliberate hierarchy, one glance per tab:
     * overview    — fleet + alerts frame the host, then the two core
                     surfaces (system, thermals), then storage
     * gpus        — the four devices, full width, room for their charts
     * containers  — the inventory surfaces: Incus, BMC, services
     * pipeline    — where every number came from, plus the wiring a
                     node still needs
   Below 1024px the grid collapses to two columns and the full-width cards
   take both, measured by the *pane* (see .wp-bento-wrap / @container in
   styles/components.css), so a docked Canvas pane never lays out narrow. */
const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "gpus", label: "GPUs" },
  { id: "containers", label: "Containers & Services" },
  { id: "pipeline", label: "Pipeline & Setup" },
];

/* Which sections a tab is responsible for — used only for the tab badge,
   so a tab can say "this view has a gap" without the card re-deriving it. */
const TAB_SECTIONS: Record<TabId, SectionKey[]> = {
  overview: ["system", "thermals"],
  gpus: ["gpus"],
  containers: ["incus", "bmc", "services"],
  pipeline: ["system", "thermals", "gpus", "bmc", "incus", "services"],
};

export interface DashboardProps {
  /** Deep-linked node id (Agent Canvas nested route). */
  focusNodeId?: string | null;
  /** Host-supplied onboarding block (the Canvas App's agent-token wiring
     notice). Rendered inside the Pipeline & Setup tab, where it belongs —
     the dashboard shell does not know what a Canvas host needs. */
  onboarding?: React.ReactNode;
}

/* A tab badge is computed from the live store, never from a guess: it
   reports the worst section state the tab is responsible for. */
function tabBadge(
  tab: TabId,
  snap: NodeSnapshot | null,
  alerts: number,
): { badge?: string; badgeTone?: "warn" | "crit" } {
  const sections = TAB_SECTIONS[tab];
  const gaps = sections.filter((key) => snap?.sections?.[key]?.status !== "ok");
  if (tab === "overview" && alerts > 0) {
    return { badge: `${alerts} alert${alerts === 1 ? "" : "s"}`, badgeTone: "crit" };
  }
  if (gaps.length) {
    return { badge: `${gaps.length} gap${gaps.length === 1 ? "" : "s"}`, badgeTone: "warn" };
  }
  return {};
}

export default function App({ focusNodeId, onboarding }: DashboardProps = {}) {
  const [theme, setTheme] = useState<"dark" | "light">(readStoredTheme);
  const [nodes, setNodes] = useState<NodeConfig[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [windowSeconds, setWindowSeconds] = useState(900);
  /* the view layer: a single app-level selection. It is *not* in the socket
     key, so switching it never reconnects or re-fetches. */
  const [tab, setTab] = useState<TabId>("overview");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<NodeConfig | null>(null);
  const [logUnit, setLogUnit] = useState<string | null>(null);
  const [nodePickerOpen, setNodePickerOpen] = useState(false);
  const setWindow = useSetWindow();

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const loadNodes = useCallback(() => {
    api<{ nodes: NodeConfig[] }>("/api/nodes")
      .then((res) => {
        setNodes(res.nodes);
        pulse.setNodes(res.nodes);
        setActiveId((current) => {
          if (focusNodeId && res.nodes.some((n) => n.id === focusNodeId)) return focusNodeId;
          if (current && res.nodes.some((n) => n.id === current)) return current;
          const preferred = res.nodes[0];
          return preferred?.id ?? "";
        });
      })
      .catch(() => setNodes([]));
  }, []);

  useEffect(() => {
    loadNodes();
  }, [loadNodes, focusNodeId]);

  useEffect(() => setWindow(windowSeconds), [windowSeconds, setWindow]);

  /* ------------------------------------------------------------------ *
   * The single /ws/telemetry subscription — mounted at the app root, once,
   * before any tab is rendered.
   *
   *   This is the architectural decision the tabs depend on. The socket
   *   lives *above* the view layer, so a tab switch is a React state change
   *   that swaps which cards render and nothing else:
   *     * the subscription key is nodeIds|windowSeconds (socket.ts), and
   *       neither changes on a tab switch, so the WebSocket is never closed
   *       and re-opened;
   *     * the history buffers are the module-level `pulse` store (store.ts),
   *       keyed per node, and `pulse.reset()` runs only on Canvas page
   *       teardown (mount.tsx) — never on a tab switch;
   *     * every card is a `useSyncExternalStore` subscriber, not an owner,
   *       so a card that is not on screen still keeps its buffer and
   *       re-renders on the next tick when it comes back.
   *   nodeIds stays empty (fleet shows all) and windowSeconds is a single
   *   app-level control shared by every tab — per-tab windows would put
   *   the window in the socket key and reconnect on every switch.
   * ------------------------------------------------------------------ */
  useTelemetrySocket({ nodeIds: [], windowSeconds });

  useLink(); // re-render on link / tick changes

  const active = nodes.find((n) => n.id === activeId) ?? null;

  /* ---- scroll-driven chrome ----
     Host-agnostic: Canvas scrolls an inner container while the standalone SPA
     scrolls the document. `useScrollRoot` measures which element actually
     scrolls *and* whether it has content to scroll, and that single measured
     result is what every BentoCard reads to choose its entrance path (see
     ScrollRootContext in primitives.tsx). */
  const rootRef = useRef<HTMLDivElement | null>(null);
  const scrollRoot = useScrollRoot(rootRef);
  /* a NEW ref object whenever the measured container changes: framer-motion
     re-attaches its listener when the container identity changes, but a
     stable ref whose .current is mutated does not trigger that. */
  const scrollContainerRef = useMemo(
    () => (scrollRoot.container ? { current: scrollRoot.container } : null),
    [scrollRoot.container],
  );
  const { scrollYProgress } = useScroll(
    scrollContainerRef ? { container: scrollContainerRef, axis: "y" as const } : { axis: "y" as const },
  );
  const bar = useSpring(scrollYProgress, { stiffness: 90, damping: 22 });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.06], [1, 0.15]);
  const heroLift = useTransform(scrollYProgress, [0, 0.06], [0, -26]);
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => setScrolled(v > 0.012));

  const link = useLink();
  const tone = link.status === "open" ? "live" : link.status === "reconnecting" ? "warn" : "idle";

  /* the live frame the badges and the pipeline card read; one subscription
     per node, shared by every card and every tab. The hook is called
     unconditionally (Rules of Hooks); useNodeSlice handles an empty id by
     returning a null snapshot. */
  const slice = useNodeSlice(activeId || null);
  const snap = slice?.snapshot ?? null;
  const fleetHealth = useFleetHealth();
  const alertCount = Object.values(fleetHealth).reduce((n, h) => n + (h.alerts?.length ?? 0), 0);

  const tabs = TABS.map((t) => ({ ...t, ...tabBadge(t.id, snap, alertCount) }));

  return (
    <ScrollRootContext.Provider value={scrollRoot}>
      <div ref={rootRef} className="min-h-full">
        {/* scroll progress rail */}
        <motion.div className="wp-progress-rail" style={{ scaleX: bar }} />

        <header className={`wp-header ${scrolled ? "is-scrolled" : ""}`}>
          <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-5 py-4 sm:px-8">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-[16px] neu-tile"
                style={{ color: "var(--c-live)" }}
              >
                <Activity size={20} />
              </span>
              <div>
                <h1 className="wp-wordmark">Workstation Pulse</h1>
                <p className="label mt-1">infrastructure observability · live telemetry</p>
              </div>
            </div>

            {/* node selector */}
            <div className="relative ml-auto">
              <button
                onClick={() => setNodePickerOpen((o) => !o)}
                className="neu-btn flex min-w-[224px] items-center gap-2 px-4 py-2.5 text-left"
              >
                <Server size={14} style={{ color: "var(--c-live)" }} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[0.82rem] font-extrabold">{active?.name ?? "select node"}</span>
                  <span className="num mt-1 block truncate text-[0.62rem] font-bold ink-3">
                    {active ? `${active.mode}${active.host ? ` · ${active.host}` : ""}` : "loading registry…"}
                  </span>
                </span>
                <ChevronDown
                  size={14}
                  className={`ink-3 transition-transform ${nodePickerOpen ? "rotate-180" : ""}`}
                />
              </button>

              {nodePickerOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNodePickerOpen(false)} />
                  <motion.ul
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute right-0 z-50 mt-2 w-[320px] overflow-hidden rounded-[18px] p-2 neu"
                  >
                    {nodes.map((n) => (
                      <li key={n.id}>
                        <button
                          onClick={() => {
                            setActiveId(n.id);
                            setNodePickerOpen(false);
                          }}
                          className="flex w-full items-center gap-3 rounded-[14px] px-3 py-2 text-left hover:neu-tile"
                          style={{ background: n.id === activeId ? "var(--track)" : "transparent" }}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[0.78rem] font-extrabold">{n.name}</span>
                            <span className="num block truncate text-[0.62rem] font-bold ink-3">
                              {n.mode} · {n.host || "local"} {n.enabled ? "" : "· paused"}
                            </span>
                          </span>
                          {n.telemetry && (
                            <StatusPill
                              tone={healthFromStatus(
                                n.telemetry.sections?.system ?? "unavailable",
                                n.telemetry.reasons?.system,
                              )}
                              text={collectorStatusLabel(
                                n.telemetry.sections?.system ?? "unavailable",
                                n.telemetry.reasons?.system,
                              )}
                            />
                          )}
                          {n.id === activeId && <Check size={14} style={{ color: "var(--c-live)" }} />}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={loadNodes}
                title="reload node registry"
                className="neu-btn inline-flex h-10 w-10 items-center justify-center"
                style={{ color: "var(--ink-2)" }}
              >
                <RefreshCw size={15} />
              </button>
              <button
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
                className="neu-btn inline-flex items-center gap-1.5 px-4 py-2.5 text-[0.76rem]"
                style={{ color: "var(--c-live)" }}
              >
                <Plus size={14} /> Add Node / BMC
              </button>
              <button
                onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
                title="toggle theme"
                className="neu-btn inline-flex h-10 items-center gap-2 px-3"
              >
                {theme === "dark" ? <Sun size={15} style={{ color: "var(--c-warn)" }} /> : <Moon size={15} style={{ color: "var(--c-live)" }} />}
                <span className="label hidden sm:block">{theme === "dark" ? "light" : "dark"}</span>
              </button>
            </div>
          </div>

          {/* the segmented tab bar: a second row inside the same sticky
             header, so the tabs stay pinned without a height calculation */}
          <div className="wp-header-tabs mx-auto flex max-w-[1500px] items-center gap-3 px-5 py-3 sm:px-8">
            <TabBar tabs={tabs} active={tab} onPick={(id) => setTab(id as TabId)} />
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <span className="label mr-1">window</span>
              {WINDOWS.map((w) => (
                <button
                  key={w.seconds}
                  title={w.seconds <= link.historySeconds
                    ? `full rate (${num(link.tickSeconds, 1)}s samples)`
                    : `downsampled to ${num(link.coarseSeconds ?? 15, 0)}s means`}
                  onClick={() => setWindowSeconds(w.seconds)}
                  className={`neu-btn wp-window-chip px-3 py-1.5 text-[0.68rem] ${windowSeconds === w.seconds ? "is-active" : ""}`}
                  style={{ color: windowSeconds === w.seconds ? "var(--c-live)" : "var(--ink-2)" }}
                >
                  {w.label}
                  {w.seconds > link.historySeconds && <span className="label ml-1">↓</span>}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-5 pb-24 sm:px-8">
          {/* the live-stream rail: app-level, so it reads the same measured
             state on every tab */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="wp-stream-rail label flex items-center gap-2">
              <span
                className={`h-1.5 w-1.5 rounded-full ${link.status === "open" ? "live-dot" : ""}`}
                style={{ background: `var(--c-${tone === "live" ? "live" : tone})` }}
              />
              websocket /ws/telemetry · {link.status} · tick {num(link.tickSeconds, 1)}s · {link.clients} client{link.clients === 1 ? "" : "s"}
            </p>
            <span className="num inline-flex items-center gap-1.5 text-[0.68rem] font-bold ink-3">
              {link.status === "open" ? <Wifi size={12} /> : <WifiOff size={12} />}
              last frame {ago(link.lastTickAt)}
              {link.resolution === "coarse"
                ? ` · ${link.windowSeconds / 3600}h at ${num(link.coarseSeconds ?? 15, 0)}s downsample`
                : ` · ${link.historySeconds / 60}m at ${num(link.tickSeconds, 1)}s`}
            </span>
          </div>

          {!active ? (
            <BentoCard span="wp-span-12">
              <p className="text-[0.85rem] font-bold ink-2">
                Loading the node registry…{" "}
                <span className="num">if this persists, the FastAPI backend on :8090 is not reachable.</span>
              </p>
            </BentoCard>
          ) : (
            <div className="wp-bento-wrap">
              <div className="wp-bento mt-5">
                {/* the view layer: only the active tab's cards are mounted.
                   The socket and the store are above this, so a switch
                   changes the card set, never the stream. */}
                <TabPane id="overview" active={tab === "overview"}>
                  <FleetStrip nodes={nodes} activeId={activeId} onPick={setActiveId} />
                  <AlertCenter onPickNode={setActiveId} />
                  <HeroBlock active={active} heroOpacity={heroOpacity} heroLift={heroLift} />
                  <CardBoundary label="system">
                    <SystemCard nodeId={activeId} />
                  </CardBoundary>
                  <CollectionPath node={active} snap={snap} />
                  <CardBoundary label="thermals">
                    <ThermalsCard nodeId={activeId} />
                  </CardBoundary>
                  <CardBoundary label="zfs">
                    <ZfsStorageCard nodeId={activeId} />
                  </CardBoundary>
                </TabPane>

                <TabPane id="gpus" active={tab === "gpus"}>
                  <CardBoundary label="gpus">
                    <GpuFarmCard nodeId={activeId} />
                  </CardBoundary>
                </TabPane>

                <TabPane id="containers" active={tab === "containers"}>
                  <CardBoundary label="incus">
                    <IncusSection nodeId={activeId} nodeMode={active.mode} onRefresh={loadNodes} />
                  </CardBoundary>
                  <CardBoundary label="bmc">
                    <BmcHealthCard nodeId={activeId} />
                  </CardBoundary>
                  <CardBoundary label="services">
                    <ServicesCard nodeId={activeId} onOpenLogs={setLogUnit} />
                  </CardBoundary>
                </TabPane>

                <TabPane id="pipeline" active={tab === "pipeline"}>
                  {onboarding}
                  <CardBoundary label="pipeline">
                    <PipelineCard nodeId={activeId} node={active} />
                  </CardBoundary>
                  <CardBoundary label="setup">
                    <SetupCard
                      nodes={nodes}
                      activeId={activeId}
                      onPickNode={setActiveId}
                      onEditNode={(node) => {
                        setEditing(node);
                        setModalOpen(true);
                      }}
                    />
                  </CardBoundary>
                </TabPane>
              </div>
            </div>
          )}

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 text-[0.68rem] font-bold ink-3">
            <span className="num">
              {nodes.length} configured nodes · sections {SECTION_ORDER.join(" / ")} · SQLite registry at backend/data
            </span>
            <button
              onClick={() => {
                setEditing(active);
                setModalOpen(true);
              }}
              className="neu-btn px-3 py-1.5 text-[0.68rem]"
              style={{ color: "var(--ink-2)" }}
            >
              edit {active?.name ?? "node"}
            </button>
          </footer>
        </main>

        <NodeModal open={modalOpen} node={editing} onClose={() => setModalOpen(false)} onSaved={loadNodes} />
        <LogDrawer nodeId={activeId} unit={logUnit} onClose={() => setLogUnit(null)} />
      </div>
    </ScrollRootContext.Provider>
  );
}

/* ------------------------------------------------------------------ *
 * Hero block — the editorial headline, now the first thing on Overview
 * rather than chrome that every tab had to scroll past.
 * ------------------------------------------------------------------ */
function HeroBlock({
  active,
  heroOpacity,
  heroLift,
}: {
  active: NodeConfig | null;
  heroOpacity: MotionValue<number>;
  heroLift: MotionValue<number>;
}) {
  return (
    <motion.section style={{ opacity: heroOpacity, y: heroLift }} className="wp-span-12 pt-2 pb-6">
      <h2 className="wp-hero-title max-w-3xl text-[2.15rem] sm:text-[2.7rem]">
        {active?.name ?? "this host"}
        <span className="ink-3 font-extrabold"> — hardware, thermals, BMC, Incus &amp; services, live.</span>
      </h2>
      <p className="mt-3 max-w-2xl text-[0.84rem] font-bold ink-2">
        Every number below is streamed by the collectors in <span className="font-mono">backend/app/collectors</span>
        {active?.mode?.startsWith("agent") ? ` and pushed by host-agent.py on ${active.host}` : " on this host"}. Nothing is
        hard-coded; a tool that is missing shows up as a tool-gap instead of a made-up value.
      </p>
    </motion.section>
  );
}
/* ------------------------------------------------------------------ *
 * Fleet strip — every registered node, one glance, all live.
 * ------------------------------------------------------------------ */
export function FleetStrip({
  nodes,
  activeId,
  onPick,
}: {
  nodes: NodeConfig[];
  activeId: string;
  onPick: (id: string) => void;
}) {
  const link = useLink();
  const { enabled, live } = fleetCoverage(nodes, link.coverage);
  return (
    <BentoCard span="wp-span-12" delay={0.01}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <p className="card-title flex items-center gap-2">
          <LayoutGrid size={15} /> Fleet
        </p>
        <p className="label">
          {nodes.length} nodes · {enabled} enabled · {live} reporting
        </p>
      </div>
      <div className="wp-col wp-col--2to3 gap-3">
        {nodes.map((node) => (
          <FleetTile key={node.id} node={node} active={node.id === activeId} onPick={() => onPick(node.id)} />
        ))}
      </div>
    </BentoCard>
  );
}

/* "collecting" used to mean "enabled", so a fleet of three enabled nodes where
   two were down still read "3 collecting". The backend counts reporting nodes on
   every tick; fall back to the per-node telemetry flags until a frame lands. */
export function fleetCoverage(nodes: NodeConfig[], measured?: FleetCoverage | null) {
  const enabled = nodes.filter((n) => n.enabled).length;
  if (measured) return { enabled, live: measured.live };
  const live = nodes.filter((n) => n.enabled && n.telemetry?.live).length;
  return { enabled, live };
}

function FleetTile({ node, active, onPick }: { node: NodeConfig; active: boolean; onPick: () => void }) {
  const sys = useSection<SystemData>(node.id, "system");
  const gpu = useSection<GpuData>(node.id, "gpus");
  const incus = useSection<IncusData>(node.id, "incus");
  const link = useLink();
  const memSeries = pulse.series(node.id, "memory.percent");
  const cpuSeries = pulse.series(node.id, "cpu.util");

  const health = useHealth(node.id);
  const ok = sys.status === "ok";
  // A node that answers with no usable sections is not healthy; the collector
  // already decided that, so paint what it said instead of re-deriving it.
  const tone =
    health.severity === "crit" ? "crit"
    : health.severity === "warn" ? "warn"
    : healthFromStatus(sys.status, sys.reason);

  return (
    <button
      onClick={onPick}
      className={`wp-fleet-tile p-4 text-left ${active ? "is-active" : "neu-tile"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[0.9rem] font-extrabold">{node.name}</p>
          <p className="num mt-0.5 truncate text-[0.64rem] font-bold ink-3">
            {node.host || "local"} · {node.mode}
          </p>
        </div>
        <StatusPill
          tone={tone}
          text={
            health.alerts.length
              ? `${health.severity.toUpperCase()} · ${health.alerts.length}`
              : collectorStatusLabel(sys.status, sys.reason)
          }
          pulse={ok}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5">
        <div>
          <p className="kpi text-[1.05rem]" style={{ color: ok ? "var(--ink)" : "var(--ink-3)" }}>
            {ok ? `${num(sys.data.cpu_load_percent, 0)}%` : "—"}
          </p>
          <p className="label">cpu</p>
          <div className="mt-1.5"><LinearBar value={sys.data?.cpu_load_percent ?? 0} tone={tone === "idle" ? "idle" : "live"} height={5} /></div>
        </div>
        <div>
          <p className="kpi text-[1.05rem]" style={{ color: ok ? "var(--ink)" : "var(--ink-3)" }}>
            {ok ? num(sys.data.memory?.percent, 0) + "%" : "—"}
          </p>
          <p className="label">ram</p>
          <div className="mt-1.5"><LinearBar value={sys.data?.memory?.percent ?? 0} tone={ok ? "ok" : "idle"} height={5} /></div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <MiniStat label="gpu" value={gpu.status === "ok" ? `${gpu.data?.count ?? gpu.data?.gpus?.length ?? 0}` : "—"} hint={gpu.data?.max_temp_c ? `${num(gpu.data.max_temp_c, 0)}°` : ""} />
        <MiniStat label="incus" value={incus.status === "ok" ? `${incus.data?.summary?.running ?? 0}/${incus.data?.summary?.total ?? incus.data?.instances?.length ?? 0}` : "—"} hint={incus.data?.summary?.memory_bytes ? bytes(incus.data.summary.memory_bytes, 0) : ""} />
        <MiniStat
          label="bmc"
          value={bmcValue(node)}
          hint={node.telemetry?.reasons?.bmc?.replace(/_/g, " ") ?? ""}
        />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="neu-tile p-2">
          <span className="label">cpu {cpuSeries.length} pts</span>
          <div className="mt-1 h-[26px]"><InlineSpark points={cpuSeries} tone="live" /></div>
        </div>
        <div className="neu-tile p-2">
          <span className="label">ram {memSeries.length} pts</span>
          <div className="mt-1 h-[26px]"><InlineSpark points={memSeries} tone="ok" /></div>
        </div>
      </div>

      <p className="num mt-2 text-[0.62rem] font-bold ink-3">
        {node.telemetry?.history_keys ?? 0} series · frame {link.tickSeconds}s cadence
      </p>
    </button>
  );
}

function InlineSpark({ points, tone }: { points: [number, number][]; tone: "live" | "ok" }) {
  const ref = useRef<SVGSVGElement | null>(null);
  const d = useMemo(() => {
    if (points.length < 2) return "";
    const vals = points.map((p) => p[1]);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const span = max - min || 1;
    return vals
      .map((v, i) => `${i ? "L" : "M"}${(i / (vals.length - 1)) * 100},${24 - ((v - min) / span) * 22}`)
      .join(" ");
  }, [points]);

  return (
    <svg ref={ref} viewBox="0 0 100 26" preserveAspectRatio="none" className="h-[26px] w-full">
      <path d={d} fill="none" stroke={`var(--c-${tone})`} strokeWidth="1.6" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* BMC cell on the fleet tile: short value, reason spelled out in the hint. */
const BMC_VALUE_BY_REASON: Record<string, string> = {
  not_configured: "n/a",
  no_data_yet: "no probe",
  endpoint_unreachable: "down",
  tool_missing: "no ipmitool",
};

function bmcValue(node: NodeConfig): string {
  const status = node.telemetry?.sections?.bmc;
  if (status === "ok") return "live";
  if (!status) return "—";
  const reason = node.telemetry?.reasons?.bmc;
  return (reason && BMC_VALUE_BY_REASON[reason]) || "n/a";
}

function MiniStat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="neu-tile px-2 py-1.5">
      <p className="num text-[0.85rem] font-extrabold leading-none">{value}</p>
      <p className="label mt-1">{label}</p>
      {hint && <p className="num text-[0.58rem] font-bold ink-3">{hint}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Collection-path identity — the measured hostname, the collection mode and
 * the per-section source. Surfaced on the overview so the machine a node's
 * numbers actually came from is never masked by the node's label.
 * ------------------------------------------------------------------ */
export function CollectionPath({
  node,
  snap,
}: {
  node: NodeConfig | null;
  snap: NodeSnapshot | null;
}) {
  if (!node) return null;
  const hostname =
    (snap?.sections?.system?.data as { hostname?: string } | undefined)?.hostname ??
    snap?.agent?.hostname ??
    "unknown";
  const source = snap?.sections?.system?.source || "—";
  return (
    <div className="neu-inset p-3">
      <p className="label">collection path</p>
      <p className="mt-1 truncate text-[0.85rem] font-extrabold">{node.mode}</p>
      <p className="num mt-1 text-[0.62rem] font-bold ink-3">
        {snap?.collected_by ?? "backend in-process"} · source {source} ·{" "}
        {/* `local` mode measures whichever machine the collector runs on,
            which is not necessarily the node's name — say what was read. */}
        measured on {hostname}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * Pipeline card — shows exactly where each section's data came from.
 * ------------------------------------------------------------------ */
export function PipelineCard({ nodeId, node }: { nodeId: string; node: NodeConfig }) {
  const slice = useNodeSlice(nodeId);
  void slice.version;
  const snap = slice.snapshot;
  const link = useLink();

  return (
    <BentoCard span="wp-span-12" id="card-pipeline" delay={0.04}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="card-title">Collector pipeline</p>
        <StatusPill
          tone={link.status === "open" ? "live" : "warn"}
          /* The collector emits a top-level agent duration_ms but no per-section
             duration_ms, so this field can be absent or null. num() already
             returns "—" for null/undefined/NaN, so drop the `?? 0` coercion:
             an absent field must read "—" (not measured), never a misleading
             "0ms" that implies a zero-cost tick. */
          text={`${link.status.toUpperCase()} · ${snap ? num(snap.duration_ms, 0) : "—"}ms`}
          pulse={link.status === "open"}
        />
      </div>

      <div className="space-y-2">
        {SECTION_ORDER.map((key) => {
          const section = snap?.sections?.[key];
          const tone = healthFromStatus(section?.status, section?.reason);
          return (
            <div key={key} className="neu-tile flex items-center gap-3 px-3 py-2.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: `var(--c-${tone})` }} />
              <span className="w-[92px] shrink-0 text-[0.74rem] font-extrabold">{key}</span>
              <span className="min-w-0 flex-1 truncate text-[0.68rem] font-bold ink-3">
                {section?.source || "—"} {section?.message ? `· ${section.message}` : ""}
              </span>
              <StatusPill tone={tone} text={section?.status ?? "pending"} />
            </div>
          );
        })}
      </div>

      <div className="mt-4 wp-col wp-col--2 gap-2.5">
        <div className="neu-inset p-3">
          <p className="label">series buffered</p>
          <p className="kpi mt-1 text-[1.25rem] ink-live">{Object.keys(slice.summary ?? {}).length}</p>
          <p className="num mt-1 text-[0.62rem] font-bold ink-3">
            ring cap {Math.round(link.historySeconds / Math.max(link.tickSeconds, 0.1))} samples/series
          </p>
        </div>
        <div className="neu-inset p-3">
          <p className="label">collection path</p>
          <p className="mt-1 truncate text-[0.85rem] font-extrabold">{node.mode}</p>
          <p className="num mt-1 text-[0.62rem] font-bold ink-3">
            {snap?.collected_by ?? "backend in-process"} ·{" "}
            {/* `local` mode measures whichever machine the collector runs on,
                which is not necessarily the node's name — say what was read. */}
            measured on{" "}
            {(snap?.sections?.system?.data as { hostname?: string } | undefined)?.hostname ??
              snap?.agent?.hostname ??
              "unknown"}
          </p>
        </div>
      </div>

      <IncusFooter nodeId={nodeId} />
    </BentoCard>
  );
}

/* ------------------------------------------------------------------ *
 * Setup card — the node onboarding and token controls, surfaced on the
 * Pipeline & Setup tab so wiring is a view, not a modal you have to hunt
 * for. It reads the same registry the fleet strip shows, and every action
 * goes through the same admin-gated endpoints the node modal uses, so
 * there is one source of truth for "what a node needs".
 * ------------------------------------------------------------------ */
export function SetupCard({
  nodes,
  activeId,
  onPickNode,
  onEditNode,
}: {
  nodes: NodeConfig[];
  activeId: string;
  onPickNode: (id: string) => void;
  onEditNode: (node: NodeConfig) => void;
}) {
  /* Enabled nodes the collector refuses because no agent token is set. These
     are the ones that need wiring: the collector answers 403 "node has no
     agent token" and the fleet shows UNAUTHORIZED per tile. Surface the fix
     on this tab so an operator does not have to open each node modal to find
     the token button. */
  const needsWiring = nodes.filter((n) => n.enabled && !n.agent_token_set && !n.has_agent_token);

  return (
    <BentoCard span="wp-span-12" id="card-setup" delay={0.05}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="card-title flex items-center gap-2">
          <ShieldAlert size={15} /> Node onboarding &amp; tokens
        </p>
        <StatusPill
          tone={needsWiring.length ? "warn" : "ok"}
          text={needsWiring.length ? `${needsWiring.length} need a token` : "all wired"}
        />
      </div>

      <div className="wp-col wp-col--2 gap-3">
        <div className="neu-inset p-3">
          <p className="label">how a node gets its numbers</p>
          <ul className="mt-2 space-y-1.5 text-[0.72rem] font-bold ink-2">
            <li>
              <span className="num ink-live">local</span> — the collector runs the shell probes on this host.
            </li>
            <li>
              <span className="num ink-live">ssh</span> — the collector runs the same probes over SSH.
            </li>
            <li>
              <span className="num ink-live">agent_push</span> — host-agent.py POSTs /api/agent/push every 1.5s,
              authenticated by a per-node token.
            </li>
            <li>
              <span className="num ink-live">agent_poll</span> — host-agent.py GETs /api/agent/poll on its own cadence.
            </li>
          </ul>
        </div>
        <div className="neu-inset p-3">
          <p className="label">the token, and why it is not in a URL</p>
          <p className="mt-2 text-[0.72rem] font-bold ink-2">
            A node token is minted by <span className="font-mono">POST /api/nodes/&lt;id&gt;/token</span> and shown
            <span className="num ink-warn"> once</span> — it is not stored retrievably. The agent reads it from
            <span className="font-mono">WP_NODE_TOKEN</span> (never as <span className="font-mono">--token</span>,
            which lands in the process argv and the shell history).
          </p>
          <p className="num mt-2 text-[0.66rem] font-bold ink-3">
            admin actions are gated by <span className="font-mono">X-Admin-Token</span>, kept in sessionStorage for
            this tab only — set it under “+ Add Node / BMC”.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="label">registry</span>
          <button
            onClick={() => {
              const n = nodes[0];
              if (n) onEditNode(n);
            }}
            className="neu-btn px-3 py-1.5 text-[0.68rem]"
            style={{ color: "var(--c-live)" }}
          >
            <Plus size={12} /> Add Node / BMC
          </button>
        </div>
        <div className="wp-col wp-col--2 gap-2">
          {nodes.map((node) => {
            const wired = node.enabled && (node.agent_token_set || node.has_agent_token);
            const needsToken = node.enabled && node.mode.startsWith("agent") && !wired;
            return (
              <button
                key={node.id}
                onClick={() => onPickNode(node.id)}
                className={`neu-tile flex flex-col gap-1.5 p-3 text-left ${node.id === activeId ? "is-active" : ""}`}
                style={{
                  borderColor: needsToken ? "var(--c-warn)" : undefined,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-[0.78rem] font-extrabold">{node.name}</span>
                  <StatusPill
                    tone={needsToken ? "warn" : node.enabled ? "ok" : "idle"}
                    text={needsToken ? "needs token" : node.enabled ? node.mode : "paused"}
                  />
                </div>
                <p className="num truncate text-[0.64rem] font-bold ink-3">
                  {node.host || "local"} · port {node.agent_port ?? 8091}
                  {node.bmc_host ? ` · bmc ${node.bmc_host}` : ""}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditNode(node);
                    }}
                    className="neu-btn px-2.5 py-1 text-[0.64rem]"
                    style={{ color: "var(--ink-2)" }}
                  >
                    edit · rotate token
                  </button>
                </div>
              </button>
            );
          })}
          {!nodes.length && (
            <p className="rounded-[14px] p-3 text-[0.78rem] font-bold ink-3 neu-inset">
              No nodes registered yet — add one under “+ Add Node / BMC”.
            </p>
          )}
        </div>
      </div>
    </BentoCard>
  );
}
