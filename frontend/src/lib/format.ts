/** Formatting + status classification helpers. Pure display logic only. */

export function bytes(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined) return "—";
  const abs = Math.abs(value);
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  let idx = 0;
  let num = value;
  while (abs >= 1024 ** (idx + 1) && idx < units.length - 1) {
    num = value / 1024 ** (idx + 1);
    idx += 1;
  }
  return `${num.toFixed(idx === 0 ? 0 : digits)} ${units[idx]}`;
}

export function rate(value: number | null | undefined, unit = "B/s"): string {
  if (value === null || value === undefined) return "—";
  return `${bytes(value, 1)}${unit === "B/s" ? "/s" : ""}`;
}

export function num(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  return value.toFixed(digits);
}

export function pct(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined) return "—";
  return `${value.toFixed(digits)}%`;
}

export function clock(ts: number | string | null | undefined): string {
  if (!ts) return "—";
  const d = typeof ts === "number" ? new Date(ts * 1000) : new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function stamp(ts: number | string | null | undefined): string {
  if (!ts) return "—";
  const d = typeof ts === "number" ? new Date(ts * 1000) : new Date(ts);
  if (Number.isNaN(d.getTime())) return String(ts);
  return d.toLocaleString([], { month: "short", day: "2-digit", hour12: false }).replace(",", "");
}

export function ago(ts: number | null | undefined, now: number = Date.now() / 1000): string {
  if (!ts) return "never";
  const secs = Math.max(0, now - ts);
  if (secs < 2) return "now";
  if (secs < 60) return `${secs.toFixed(0)}s ago`;
  if (secs < 3600) return `${(secs / 60).toFixed(0)}m ago`;
  if (secs < 86400) return `${(secs / 3600).toFixed(1)}h ago`;
  return `${(secs / 86400).toFixed(1)}d ago`;
}

export type Tone = "ok" | "warn" | "crit" | "idle" | "live";

/** Threshold defaults, one entry per rule family, mirroring
 *  backend/app/config.py and overwritten by the table the collector publishes
 *  on every tick. The backend evaluates the rules; these numbers exist only so
 *  the very first frame is not mis-coloured before that table arrives, and so a
 *  card can draw a threshold marker. Call sites pick the family that matches
 *  the metric instead of passing ad-hoc pairs, which is what let CPU, memory
 *  and disk drift to three different "load" bands. */
import type { Thresholds } from "./types";

const FALLBACK: Required<Thresholds> = {
  thermal_warn: 70, thermal_crit: 88,
  vram_warn: 85, vram_crit: 97,
  util_warn: 90, util_crit: 99.5,
  power_warn: 300, power_crit: 400,
  mem_warn: 80, mem_crit: 93,
  swap_warn: 40, swap_crit: 80,
  load_warn: 0.85, load_crit: 1.25,
  disk_warn: 80, disk_crit: 90,
  fan_crit_low_rpm: 400, uptime_warn_low: 600,
};

let current: Thresholds = { ...FALLBACK };

export function setThresholds(table: Partial<Thresholds> | undefined) {
  // Replace, don't merge: the collector publishes its whole table, so a key the
  // payload omits means this server does not define it. Merging would keep a
  // previously connected collector's numbers alive after a switch.
  current = { ...FALLBACK, ...(table ?? {}) };
}

export function thresholds(): Thresholds {
  return current;
}

/** warn/crit pair for a rule family, falling back to the mirrored defaults. */
const PAIRS: Array<[keyof Thresholds, keyof Thresholds]> = [
  ["thermal_warn", "thermal_crit"],
  ["vram_warn", "vram_crit"],
  ["util_warn", "util_crit"],
  ["power_warn", "power_crit"],
  ["mem_warn", "mem_crit"],
  ["swap_warn", "swap_crit"],
  ["load_warn", "load_crit"],
  ["disk_warn", "disk_crit"],
];

export function band(family: keyof Thresholds): { warn: number; crit: number } {
  const pair = PAIRS.find(([w]) => w === family);
  const warnKey = family;
  const critKey = pair?.[1] ?? family;
  return {
    warn: current[warnKey] ?? FALLBACK[warnKey],
    crit: current[critKey] ?? FALLBACK[critKey],
  };
}

export function valueTone(value: number | null | undefined, warn: number, crit: number): Tone {
  if (value === null || value === undefined || Number.isNaN(value)) return "idle";
  if (value >= crit) return "crit";
  if (value >= warn) return "warn";
  return "ok";
}

/** Tone for a metric that belongs to one of the shared rule families. */
export function familyTone(value: number | null | undefined, family: keyof Thresholds): Tone {
  const { warn, crit } = band(family);
  return valueTone(value, warn, crit);
}

export const thermalTone = (c: number | null | undefined) => familyTone(c, "thermal_warn");
export const loadAvgTone = (perCore: number | null | undefined) => familyTone(perCore, "load_warn");
export const cpuTone = (pct: number | null | undefined) => familyTone(pct, "util_warn");
export const memTone = (pct: number | null | undefined) => familyTone(pct, "mem_warn");
export const swapTone = (pct: number | null | undefined) => familyTone(pct, "swap_warn");
export const diskTone = (pct: number | null | undefined) => familyTone(pct, "disk_warn");
export const vramTone = (pct: number | null | undefined) => familyTone(pct, "vram_warn");
export const powerTone = (w: number | null | undefined) => familyTone(w, "power_warn");
/** Per-sensor limits from lm-sensors win over the shared thermal band. */
export const sensorTone = (c: number | null | undefined, warn?: number | null, crit?: number | null) =>
  valueTone(c, warn ?? band("thermal_warn").warn, crit ?? band("thermal_crit").crit);

export function severityTone(severity: string | undefined): Tone {
  return severity === "crit" ? "crit" : severity === "warn" ? "warn" : "ok";
}

export const toneVar: Record<Tone, string> = {
  ok: "var(--c-ok)",
  warn: "var(--c-warn)",
  crit: "var(--c-crit)",
  idle: "var(--c-idle)",
  live: "var(--c-live)",
};

export const statusLabel: Record<string, string> = {
  ok: "LIVE",
  // `unavailable` alone does not mean the tool is absent — see
  // collectorStatusLabel for the reason-aware wording.
  unavailable: "NO DATA",
  error: "ERROR",
  stale: "STALE",
  unauthorized: "UNAUTHORIZED",
};

/** `unavailable` covers four different operator problems. Only one of them is a
 *  missing tool, so the badge has to say which: an unreachable host should not
 *  send someone off to `apt install` on a machine that is simply down. */
const UNAVAILABLE_LABELS: Record<string, string> = {
  tool_missing: "TOOL MISSING",
  endpoint_unreachable: "HOST DOWN",
  not_configured: "NOT CONFIGURED",
  no_data_yet: "NO AGENT YET",
};

export function collectorStatusLabel(status: string | undefined, reason?: string): string {
  if (status === "unavailable") {
    return (reason && UNAVAILABLE_LABELS[reason]) || statusLabel.unavailable;
  }
  return statusLabel[status ?? ""] ?? statusLabel.unavailable;
}

/** Heading inside the notice block: same distinctions as the badge, sentence case. */
const UNAVAILABLE_HEADINGS: Record<string, string> = {
  tool_missing: "Tool not installed",
  endpoint_unreachable: "Host unreachable",
  not_configured: "Not configured",
  no_data_yet: "No agent data yet",
};

export function collectorNoticeHeading(status: string, reason?: string): string {
  if (status === "unavailable") {
    return (reason && UNAVAILABLE_HEADINGS[reason]) || "No data available";
  }
  if (status === "stale") return "Stale feed";
  if (status === "unauthorized") return "Not authorized";
  return "Collection error";
}

export function healthFromStatus(status: string | undefined, reason?: string): Tone {
  switch (status) {
    case "ok":
      return "live";
    case "stale":
      return "warn";
    case "unavailable":
      // A dead endpoint is a fault; a tool this host never had is not. Treating
      // every `unavailable` as idle hid offline hosts behind a grey badge.
      if (reason === "endpoint_unreachable") return "crit";
      if (reason === "not_configured" || reason === "no_data_yet") return "warn";
      return "idle";
    case "unauthorized":
      // config gap the operator can fix (missing node token), not broken hardware
      return "warn";
    case "error":
      return "crit";
    default:
      return "idle";
  }
}

export function titleCase(text: string): string {
  return text.replace(/[_-]/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export function shortKey(key: string): string {
  const parts = key.split(".");
  return parts.slice(1).join(".") || key;
}
