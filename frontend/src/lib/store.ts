/** Live telemetry store: one WebSocket in, per-node version counters out.
 *
 *  History is kept client-side as trimmed sample arrays so sparklines can be
 *  redrawn every frame without another HTTP round-trip. The server remains the
 *  only source of numbers — this file only buffers what it streamed.
 */
import { useCallback, useSyncExternalStore } from "react";

import { setThresholds } from "./format";

import type {
  Alert,
  Collector,
  FleetCoverage,
  HelloPayload,
  NodeConfig,
  NodeHealth,
  NodeSnapshot,
  SectionKey,
  SeriesMap,
  SummaryMap,
  Thresholds,
  TickPayload,
} from "./types";

export type LinkStatus = "connecting" | "open" | "reconnecting" | "closed";

const HISTORY_CAP = 1400;

interface Slice {
  snapshot: NodeSnapshot | null;
  history: Map<string, [number, number][]>;
  latest: Record<string, [number, number]>;
  summary: SummaryMap;
  version: number;
}

class PulseStore {
  nodes: NodeConfig[] = [];
  nodesVersion = 0;
  slices: Record<string, Slice> = {};
  link: LinkStatus = "connecting";
  linkVersion = 0;
  lastTickAt = 0;
  tickSeconds = 1.5;
  historySeconds = 1800;
  windowSeconds = 900;
  backfillSeconds = 86400;
  clients = 0;
  /** enabled vs reporting node counts, as measured by the backend on the last tick */
  coverage: FleetCoverage | null = null;
  /** node id -> server-evaluated health (worst severity + fired rules) */
  health: Record<string, NodeHealth> = {};
  healthVersion = 0;
  /** coarse-ring bucket width the server reported (0 until it says) */
  coarseSeconds = 0;
  /** thresholds published by the collector; the UI never hardcodes its own */
  thresholds: Thresholds = {};
  /** which ring the current window was served from */
  resolution: "full" | "coarse" = "full";
  listeners = new Set<() => void>();
  private timer: number | undefined;

  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };

  emit() {
    for (const fn of this.listeners) fn();
  }

  setWindow(seconds: number) {
    this.windowSeconds = seconds;
    this.trim();
    this.recomputeSummaries();
  }

  setNodes(nodes: NodeConfig[]) {
    this.nodes = nodes;
    this.nodesVersion += 1;
    this.emit();
  }

  slice(nodeId: string): Slice {
    if (!this.slices[nodeId]) {
      this.slices[nodeId] = {
        snapshot: null,
        history: new Map(),
        latest: {},
        summary: {},
        version: 0,
      };
    }
    return this.slices[nodeId];
  }

  applyHello(payload: HelloPayload) {
    this.tickSeconds = payload.tick_seconds ?? this.tickSeconds;
    this.historySeconds = payload.history_seconds ?? this.historySeconds;
    this.backfillSeconds = payload.backfill_seconds ?? this.backfillSeconds;
    this.coarseSeconds = payload.coarse_seconds ?? this.coarseSeconds;
    if (payload.window) this.windowSeconds = payload.window;
    for (const [nodeId, blob] of Object.entries(payload.backfill ?? {})) {
      const slice = this.slice(nodeId);
      if (blob.snapshot) slice.snapshot = blob.snapshot;
      if (blob.resolution) this.resolution = blob.resolution;
      for (const [key, pts] of Object.entries(blob.points ?? {})) {
        if (!pts.length) continue;
        slice.history.set(key, pts.map((p) => [p[0], p[1]] as [number, number]));
      }
      slice.summary = blob.summary ?? {};
      const last = new Map<string, [number, number]>();
      for (const [key, pts] of slice.history) if (pts.length) last.set(key, pts[pts.length - 1]);
      slice.latest = Object.fromEntries(last);
      slice.version += 1;
    }
    this.link = "open";
    this.linkVersion += 1;
    this.emit();
  }

  applyTick(payload: TickPayload) {
    this.lastTickAt = Date.now() / 1000;
    this.clients = payload.clients ?? this.clients;
    if (payload.coverage) this.coverage = payload.coverage;
    this.tickSeconds = payload.tick_seconds ?? this.tickSeconds;
    if (payload.health) {
      this.health = payload.health;
      this.healthVersion += 1;
    }
    if (payload.thresholds) {
      this.thresholds = payload.thresholds;
      setThresholds(payload.thresholds);
    }
    const now = this.lastTickAt;
    for (const [nodeId, snapshot] of Object.entries(payload.snapshots ?? {})) {
      const slice = this.slice(nodeId);
      slice.snapshot = snapshot;
      const incoming = payload.series?.[nodeId] ?? {};
      for (const [key, point] of Object.entries(incoming)) {
        const buf = slice.history.get(key);
        if (!buf) {
          slice.history.set(key, [point]);
        } else if (buf[buf.length - 1]?.[0] !== point[0]) {
          buf.push(point);
          if (buf.length > HISTORY_CAP) buf.splice(0, buf.length - HISTORY_CAP);
        }
      }
      slice.latest = incoming;
      // roll the window forward: drop samples older than windowSeconds
      const cutoff = now - this.windowSeconds;
      for (const [key, buf] of slice.history) {
        if (buf.length && buf[0][0] < cutoff) {
          const trimmed = buf.filter((p) => p[0] >= cutoff);
          slice.history.set(key, trimmed);
        }
      }
      slice.version += 1;
    }
    this.emit();
  }

  private trim() {
    const cutoff = Date.now() / 1000 - this.windowSeconds;
    for (const slice of Object.values(this.slices)) {
      for (const [key, buf] of slice.history) {
        if (buf.length && buf[0][0] < cutoff) slice.history.set(key, buf.filter((p) => p[0] >= cutoff));
      }
      slice.version += 1;
    }
  }

  recomputeSummaries() {
    for (const slice of Object.values(this.slices)) {
      const out: SummaryMap = {};
      for (const [key, buf] of slice.history) {
        if (!buf.length) continue;
        let min = Infinity;
        let max = -Infinity;
        let sum = 0;
        for (const p of buf) {
          if (p[1] < min) min = p[1];
          if (p[1] > max) max = p[1];
          sum += p[1];
        }
        out[key] = {
          min,
          max,
          avg: sum / buf.length,
          last: buf[buf.length - 1][1],
          samples: buf.length,
        };
      }
      slice.summary = out;
      slice.version += 1;
    }
    this.emit();
  }

  setLink(status: LinkStatus) {
    this.link = status;
    this.linkVersion += 1;
    this.emit();
  }

  startStalenessTimer() {
    if (this.timer) return;
    this.timer = window.setInterval(() => {
      if (this.lastTickAt && Date.now() / 1000 - this.lastTickAt > 12) this.setLink("reconnecting");
    }, 2000);
  }

  stopStalenessTimer() {
    if (this.timer) window.clearInterval(this.timer);
    this.timer = undefined;
  }

  /** Drop every buffered frame. Hosts that remount repeatedly use this so a
   *  new mount never renders telemetry from a closed connection. */
  reset() {
    this.stopStalenessTimer();
    this.nodes = [];
    this.nodesVersion += 1;
    this.slices = {};
    this.link = "connecting";
    this.lastTickAt = 0;
    this.clients = 0;
    this.health = {};
    this.resolution = "full";
    // Coverage is measured by the server on its ticks: leaving it set would let
    // one collector's "1/3 reporting" survive onto another connection.
    this.coverage = null;
    this.linkVersion += 1;
    this.emit();
  }

  /** series values for a key, newest last */
  series(nodeId: string, key: string): [number, number][] {
    return this.slice(nodeId).history.get(key) ?? [];
  }

  keys(nodeId: string): string[] {
    return Array.from(this.slice(nodeId).history.keys());
  }
}

export const pulse = new PulseStore();

/* ------------------------------------------------------------------ */
/* React bindings                                                      */
/* ------------------------------------------------------------------ */
export function useNodes() {
  const version = useSyncExternalStore(
    pulse.subscribe,
    () => pulse.nodesVersion,
    () => pulse.nodesVersion,
  );
  void version;
  return pulse.nodes;
}

export function useLink() {
  const version = useSyncExternalStore(
    pulse.subscribe,
    () => pulse.linkVersion + (pulse.lastTickAt ? 1 : 0),
    () => pulse.linkVersion + (pulse.lastTickAt ? 1 : 0),
  );
  void version;
  return {
    status: pulse.link,
    tickSeconds: pulse.tickSeconds,
    clients: pulse.clients,
    coverage: pulse.coverage,
    lastTickAt: pulse.lastTickAt,
    windowSeconds: pulse.windowSeconds,
    historySeconds: pulse.historySeconds,
    backfillSeconds: pulse.backfillSeconds,
    resolution: pulse.resolution,
    coarseSeconds: pulse.coarseSeconds,
  };
}

export function useNodeSlice(nodeId: string | null): Slice & { nodeId: string | null } {
  const version = useSyncExternalStore(
    pulse.subscribe,
    () => (nodeId ? pulse.slice(nodeId).version : 0),
    () => (nodeId ? pulse.slice(nodeId).version : 0),
  );
  void version;
  if (!nodeId) return { snapshot: null, history: new Map(), latest: {}, summary: {}, version: 0, nodeId: null };
  return { ...pulse.slice(nodeId), nodeId };
}

export function useSection<T>(nodeId: string | null, key: SectionKey): Collector<T> {
  const slice = useNodeSlice(nodeId);
  const raw = slice.snapshot?.sections?.[key] as Collector<T> | undefined;
  if (!raw) {
    return {
      status: "unavailable",
      source: "none",
      message: "waiting for the first telemetry frame",
      data: {} as T,
      attempted: [],
    };
  }
  return raw;
}

export function useSeries(nodeId: string | null, key: string): [number, number][] {
  const slice = useNodeSlice(nodeId);
  void slice.version;
  if (!nodeId) return [];
  return pulse.series(nodeId, key);
}

export function useSummary(nodeId: string | null) {
  const slice = useNodeSlice(nodeId);
  void slice.version;
  return nodeId ? slice.summary : {};
}

/** Server-evaluated health for one node; falls back to the snapshot's own
 *  alerts so a card still has a state before the first health map arrives. */
export function useHealth(nodeId: string | null): NodeHealth {
  const slice = useNodeSlice(nodeId);
  void slice.version;
  const alerts = nodeId ? (pulse.health[nodeId]?.alerts ?? slice.snapshot?.alerts ?? []) : [];
  const worst = alerts.reduce<NodeHealth["severity"]>((acc, a) => {
    const rank = { ok: 0, warn: 1, crit: 2 };
    return rank[a.severity] > rank[acc] ? a.severity : acc;
  }, "ok");
  return { severity: worst, alerts, age_seconds: nodeId ? pulse.health[nodeId]?.age_seconds ?? 0 : 0 };
}

/** Fleet-wide health map, recomputed whenever a tick lands. */
export function useFleetHealth(): Record<string, NodeHealth> {
  const version = useSyncExternalStore(
    pulse.subscribe,
    () => pulse.healthVersion,
    () => pulse.healthVersion,
  );
  void version;
  return pulse.health;
}

export function useThresholds(): Thresholds {
  const version = useSyncExternalStore(
    pulse.subscribe,
    () => pulse.linkVersion,
    () => pulse.linkVersion,
  );
  void version;
  return pulse.thresholds;
}

/** The fired rule for one metric, if any — lets a card colour itself from the
 *  same evaluation the alert list shows. */
export function useAlertFor(nodeId: string | null, metricPrefix: string): Alert | undefined {
  const health = useHealth(nodeId);
  return health.alerts.find((a) => a.metric.startsWith(metricPrefix));
}

export function useSetWindow() {
  return useCallback((seconds: number) => pulse.setWindow(seconds), []);
}

export type { SeriesMap };
