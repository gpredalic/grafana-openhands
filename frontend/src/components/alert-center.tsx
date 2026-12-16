/** Alert center — every threshold rule the collector says is firing, fleet-wide.
 *
 *  The backend evaluates the rules (app/alerts.py); this component only sorts
 *  and paints them, so a badge and an alert row can never disagree. */
import { Activity, AlertTriangle, ServerCrash, ShieldAlert, Zap } from "lucide-react";

import { BentoCard, StatusPill } from "./primitives";
import { ago, severityTone } from "../lib/format";
import { pulse, useFleetHealth } from "../lib/store";
import type { Alert } from "../lib/types";

const RULE_ICON: Record<string, typeof Zap> = {
  thermal: Zap,
  vram: Activity,
  util: Activity,
  power: Zap,
  memory: Activity,
  swap: Activity,
  load: Activity,
  disk: ServerCrash,
  zpool: ServerCrash,
  zfs_capacity: ServerCrash,
  nvme: ServerCrash,
  fan: Activity,
  psu: Zap,
  uptime: Activity,
  offline: ServerCrash,
  no_data: ShieldAlert,
};

const LABEL: Record<string, string> = {
  thermal: "thermal",
  vram: "VRAM",
  util: "utilisation",
  power: "power draw",
  memory: "memory",
  swap: "swap",
  load: "load",
  disk: "capacity",
  zpool: "ZFS pool",
  zfs_capacity: "ZFS capacity",
  nvme: "NVMe",
  fan: "fan",
  psu: "PSU",
  uptime: "uptime",
  offline: "telemetry",
  no_data: "no data",
};

function nodeName(nodeId: string): string {
  return pulse.nodes.find((n) => n.id === nodeId)?.name ?? nodeId;
}

function formatValue(a: Alert): string {
  const unit = a.unit === "C" ? "°C" : a.unit === "%" ? "%" : a.unit === "W" ? " W" : a.unit === "RPM" ? " RPM" : a.unit === "x" ? "×" : a.unit === "s" ? "s" : "";
  const value = typeof a.value === "number" ? a.value.toLocaleString(undefined, { maximumFractionDigits: 1 }) : String(a.value);
  return `${value}${unit}`;
}

function formatLimit(v: number | string): string {
  return typeof v === "number" ? v.toLocaleString(undefined, { maximumFractionDigits: 2 }) : String(v);
}

export function AlertCenter({ onPickNode }: { onPickNode: (id: string) => void }) {
  const health = useFleetHealth();
  const rows: Array<{ nodeId: string; alert: Alert }> = [];
  for (const [nodeId, h] of Object.entries(health)) {
    for (const alert of h.alerts ?? []) rows.push({ nodeId, alert });
  }
  rows.sort((x, y) => {
    const rank = { crit: 0, warn: 1, ok: 2 } as Record<string, number>;
    return (rank[x.alert.severity] ?? 2) - (rank[y.alert.severity] ?? 2) ||
      x.nodeId.localeCompare(y.nodeId);
  });

  const crit = rows.filter((r) => r.alert.severity === "crit").length;
  const warn = rows.filter((r) => r.alert.severity === "warn").length;

  return (
    <BentoCard span="wp-span-12" delay={0.03}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="card-title flex items-center gap-2">
          <ShieldAlert size={15} /> Alert center
        </p>
        <div className="flex items-center gap-2">
          <StatusPill tone={crit ? "crit" : warn ? "warn" : "ok"} text={`${crit} crit · ${warn} warn`} pulse={crit > 0} />
          <span className="label">rules evaluated by the collector, not the browser</span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="neu-inset flex items-center gap-3 p-4">
          <Activity size={16} style={{ color: "var(--c-ok)" }} />
          <p className="text-[0.8rem] font-bold ink-2">
            No rules firing across {Object.keys(health).length || pulse.nodes.length} nodes. Thresholds come from
            <span className="font-mono"> backend/app/config.py</span> and are published to this UI, so colours and
            alerts cannot drift apart.
          </p>
        </div>
      ) : (
        <div className="wp-col wp-col--2to3 gap-2.5">
          {rows.map(({ nodeId, alert }) => {
            const Icon = RULE_ICON[alert.rule] ?? AlertTriangle;
            const tone = severityTone(alert.severity);
            return (
              <button
                key={`${nodeId}:${alert.metric}`}
                onClick={() => onPickNode(nodeId)}
                className="wp-alert-tile neu-tile p-3.5 text-left"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon size={14} style={{ color: `var(--c-${tone})` }} />
                    <span className="truncate text-[0.8rem] font-extrabold">{LABEL[alert.rule] ?? alert.rule}</span>
                  </span>
                  <span className="kpi shrink-0 text-[0.95rem]" style={{ color: `var(--c-${tone})` }}>
                    {formatValue(alert)}
                  </span>
                </div>
                <p className="mt-1.5 truncate text-[0.72rem] font-bold ink-2">{alert.label}</p>
                <p className="num mt-1 truncate text-[0.62rem] font-bold ink-3">
                  {nodeName(nodeId)} · warn {formatLimit(alert.warn)} · crit {formatLimit(alert.crit)}
                  {alert.severity === "warn" && alert.unit === "s" ? ` · ${ago(Date.now() / 1000 - Number(alert.value))} ago` : ""}
                </p>
                {alert.note && (
                  <p className="mt-1.5 text-[0.66rem] font-bold" style={{ color: `var(--c-${tone})` }}>
                    {alert.note}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </BentoCard>
  );
}
