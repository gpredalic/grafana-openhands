import {
  Activity,
  Cpu,
  Database,
  Zap,
  Gauge,
  HardDrive,
  MemoryStick,
  Server,
  Thermometer,
} from "lucide-react";

import { BentoCard, CardHeader, CollectorNotice, LinearBar, Metric, Sparkline, StatusPill } from "./primitives";
import {
  ago,
  bytes,
  collectorStatusLabel,
  cpuTone as cpuToneOf,
  diskTone,
  memTone as memToneOf,
  num,
  pct,
  sensorTone,
  thermalTone,
} from "../lib/format";
import { pulse, useNodeSlice, useSection } from "../lib/store";
import type { SystemData, ZfsPool } from "../lib/types";

/* ------------------------------------------------------------------ *
 * SystemCard — CPU, memory and load. The host's core surface.
 *
 *   Split from the previous single "System & Host Overview" card, which
 *   carried storage (ZFS + NVMe + mounts) inside it: that made it the
 *   longest card in the grid and forced the Overview view to scroll past
 *   storage to reach thermals. Storage now has its own surface below.
 * ------------------------------------------------------------------ */
export function SystemCard({ nodeId }: { nodeId: string }) {
  const sys = useSection<SystemData>(nodeId, "system");
  const slice = useNodeSlice(nodeId);
  void slice.version;

  const cpuSeries = pulse.series(nodeId, "cpu.util");
  const memSeries = pulse.series(nodeId, "memory.used_gb");
  const memSummary = slice.summary["memory.used_gb"];
  const cores = sys.data?.cores ?? [];
  const mem = sys.data?.memory;
  const swap = sys.data?.swap;

  const cpuTone = cpuToneOf(sys.data?.cpu_load_percent);
  const memTone = memToneOf(mem?.percent);

  return (
    <BentoCard span="wp-span-6" id="card-host" delay={0.02}>
      <CardHeader
        title="System — CPU, Memory & Load"
        icon={<Server size={17} />}
        kicker={sys.status === "ok" ? `${sys.data.hostname} · ${sys.data.transport}` : "host telemetry"}
        right={
          <StatusPill
            tone={sys.status === "ok" ? "live" : "idle"}
            text={sys.status === "ok" ? `LIVE ${num(sys.data?.cpu_load_percent, 0)}% CPU` : collectorStatusLabel(sys.status, sys.reason)}
            pulse={sys.status === "ok"}
          />
        }
      />

      {sys.status !== "ok" && (
        <CollectorNotice status={sys.status} source={sys.source} message={sys.message} attempted={sys.attempted} reason={sys.reason} />
      )}

      {sys.status === "ok" && (
        <>
          <div className="wp-col wp-col--2 gap-4">
            <Metric
              value={num(sys.data.cpu_load_percent, 1)}
              unit="%"
              label="CPU load avg"
              tone={cpuTone}
              hint={`load ${sys.data.loadavg?.join(" / ") ?? "—"}`}
            />
            <Metric
              value={mem ? (mem.used / 1e9).toFixed(1) : "—"}
              unit={`of ${mem && mem.total ? (mem.total / 1e9).toFixed(0) : "—"} GB`}
              label="RAM in use"
              tone={memTone}
              hint={pct(mem?.percent, 1)}
            />
          </div>

          <div className="mt-5 wp-col">
            <div className="neu-inset p-3">
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className="label">CPU % · {sys.data.cpu_model}</span>
                <span className="num text-[0.7rem] font-bold ink-3">
                  {sys.data.cpu_count_physical}c / {sys.data.cpu_count_logical}t
                  {sys.data.cpu_governor ? ` · ${sys.data.cpu_governor}` : ""}
                </span>
              </div>
              <Sparkline points={cpuSeries} tone={cpuTone} height={54} />
            </div>
            <div className="neu-inset p-3">
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className="label">RAM used (GB) · rolling window</span>
                <span className="num text-[0.7rem] font-bold ink-3">
                  {memSummary ? `avg ${num(memSummary.avg, 1)} · max ${num(memSummary.max, 1)}` : "buffering…"}
                </span>
              </div>
              <Sparkline points={memSeries} tone={memTone} height={48} min={0} />
            </div>
          </div>

          {/* per-core bars: auto-fill with a readable minimum cell, so a
             24-core host on a 340px pane wraps to a legible row instead of
             24 ~7px cells whose 0.55rem labels collide */}
          <div className="mt-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="label">Per-core load</span>
              <span className="label">{cores.length} logical cores</span>
            </div>
            <div
              className="grid gap-1.5"
              /* minmax keeps every cell wide enough to hold its label; the
                 count is what wraps, not the width */
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(2.6rem, 1fr))" }}
            >
              {cores.slice(0, 24).map((core) => (
                <div key={core.id} className="flex flex-col items-center gap-1" title={`cpu${core.id}: ${core.load}%`}>
                  <div className="neu-track flex h-11 w-full items-end" style={{ width: "100%" }}>
                    <div
                      className="w-full rounded-full transition-[height] duration-500"
                      style={{
                        height: `${Math.max(4, core.load)}%`,
                        background: `linear-gradient(180deg, ${
                          cpuToneOf(core.load) === "ok" ? "var(--c-ok)" : cpuToneOf(core.load) === "warn" ? "var(--c-warn)" : "var(--c-crit)"
                        }, color-mix(in oklab, var(--c-live) 70%, transparent))`,
                      }}
                    />
                  </div>
                  <span className="num text-[0.55rem] font-bold ink-3">{core.id}</span>
                </div>
              ))}
            </div>
          </div>

          {/* swap / uptime / kernel / procs */}
          <div className="mt-5 wp-col wp-col--4 gap-3">
            <Tile icon={<MemoryStick size={14} />} label="Swap" value={pct(swap?.percent, 1)} sub={bytes(swap?.used ?? 0, 0)} />
            <Tile icon={<Activity size={14} />} label="Uptime" value={sys.data.uptime_pretty} sub={`boot ${ago(sys.data.boot_time)}`} />
            <Tile icon={<Gauge size={14} />} label="Kernel" value={sys.data.kernel} sub={sys.data.arch} />
            <Tile icon={<Cpu size={14} />} label="Procs" value={String(sys.data.process_count)} sub={`idle ${pct(sys.data.cpu_breakdown?.idle, 0)}`} />
          </div>
        </>
      )}
    </BentoCard>
  );
}

/* ------------------------------------------------------------------ *
 * ZfsStorageCard — ZFS pools (zroot) plus the drives and mounts behind them.
 *
 *   Its own surface on the Overview tab, so storage is one glance rather
 *   than the tail of the system card.
 * ------------------------------------------------------------------ */
export function ZfsStorageCard({ nodeId }: { nodeId: string }) {
  const sys = useSection<SystemData>(nodeId, "system");
  const slice = useNodeSlice(nodeId);
  void slice.version;

  const zfs = sys.data?.zfs;

  return (
    <BentoCard span="wp-span-12" id="card-zfs" delay={0.07}>
      <CardHeader
        title="ZFS Storage"
        icon={<Database size={17} />}
        kicker={sys.status === "ok" ? `${(zfs?.pools ?? []).length} pool${(zfs?.pools ?? []).length === 1 ? "" : "s"} · ${zfs?.source || "no pool source"}` : "zpool / block device"}
        right={
          <StatusPill
            tone={sys.status === "ok" ? "live" : "idle"}
            text={sys.status === "ok" ? `${(zfs?.pools ?? []).length} pools` : collectorStatusLabel(sys.status, sys.reason)}
            pulse={sys.status === "ok"}
          />
        }
      />

      {sys.status !== "ok" && (
        <CollectorNotice status={sys.status} source={sys.source} message={sys.message} attempted={sys.attempted} reason={sys.reason} />
      )}

      {sys.status === "ok" && (
        <>
          <div className="space-y-2.5">
            {(zfs?.pools ?? []).map((pool) => (
              <ZfsRow key={pool.name} pool={pool} arc={zfs?.arc} />
            ))}
            {!zfs?.pools?.length && (
              <p className="rounded-[14px] p-3 text-[0.78rem] font-bold ink-3 neu-inset">
                No ZFS pools reported by {sys.attempted.join(", ") || "the collector"}
              </p>
            )}
          </div>

          {/* NVMe + mounts */}
          <div className="mt-5 wp-col wp-col--2 gap-2">
            {(sys.data?.nvme ?? []).map((drive) => (
              <div key={drive.name} className="neu-tile flex items-center gap-3 p-3">
                <HardDrive size={16} className="shrink-0 ink-2" />
                <div className="min-w-0">
                  <p className="truncate text-[0.78rem] font-extrabold">{drive.model || drive.name}</p>
                  <p className="num truncate text-[0.68rem] font-bold ink-3">
                    {drive.name} · {drive.state} · {drive.size ? bytes(drive.size, 0) : "size n/a"} · {drive.firmware || "fw —"}
                  </p>
                </div>
              </div>
            ))}
            {(sys.data?.mounts ?? []).slice(0, 4).map((m) => (
              <div key={m.mountpoint} className="neu-tile p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[0.76rem] font-extrabold">{m.mountpoint}</span>
                  <span className="num text-[0.68rem] font-bold ink-3">{pct(m.percent, 0)} of {bytes(m.total, 0)}</span>
                </div>
                <div className="mt-2">
                  <LinearBar value={m.percent} tone={diskTone(m.percent)} height={6} />
                </div>
                <p className="num mt-1.5 text-[0.65rem] font-bold ink-3">{m.device} · {m.fstype}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </BentoCard>
  );
}


function ZfsRow({ pool, arc }: { pool: ZfsPool; arc?: Record<string, number> }) {
  const healthTone = pool.health?.toUpperCase() === "ONLINE" ? "ok" : pool.health?.toUpperCase() === "DEGRADED" ? "warn" : "crit";
  const capNum = pool.cap_percent ?? Number(String(pool.cap ?? "").replace("%", ""));
  const arcData = arc ?? {};
  const io = pool.io ?? {};
  const ops = io.ops !== undefined ? Number(io.ops) : null;

  return (
    <div className="neu-inset p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StatusPill tone={healthTone} text={pool.health || "UNKNOWN"} />
          <span className="text-[0.86rem] font-extrabold">{pool.name}</span>
        </div>
        <span className="num text-[0.7rem] font-bold ink-3">
          {pool.alloc || "—"} used · {pool.free || "—"} free · {pool.size || "—"} total
          {pool.frag ? ` · frag ${pool.frag}` : ""}
          {pool.errors ? ` · ${pool.errors} errs` : ""}
        </span>
      </div>
      <div className="mt-2.5">
        <LinearBar value={Number.isFinite(capNum) ? capNum : 0} tone={diskTone(capNum)} height={7} />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="num text-[0.65rem] font-bold ink-3">
          {pool.mountpoint ? `mount ${pool.mountpoint} · ` : ""}
          {ops !== null ? `${ops} pool ops · ` : ""}
          {arcData.size ? `ARC ${bytes(arcData.size, 0)} (${pct(arcData.percent, 0)} of cache)` : "ARC n/a"}
        </p>
        {pool.kstat_state && <span className="label">kstat: {pool.kstat_state}</span>}
      </div>
    </div>
  );
}

function Tile({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="neu-tile p-3">
      <span className="mb-1.5 flex items-center gap-1.5 label">
        {icon}
        {label}
      </span>
      <p className="truncate text-[0.85rem] font-extrabold">{value}</p>
      {sub && <p className="num mt-0.5 truncate text-[0.65rem] font-bold ink-3">{sub}</p>}
    </div>
  );
}

export function ThermalsCard({ nodeId }: { nodeId: string }) {
  const th = useSection<{ sensors: import("../lib/types").ThermalSensor[]; chips: string[]; peaks: Record<string, number> }>(
    nodeId,
    "thermals",
  );
  const slice = useNodeSlice(nodeId);
  void slice.version;
  const sensors = th.data?.sensors ?? [];
  const withTemp = sensors.filter((s) => s.temp_c !== null && s.temp_c !== undefined);
  const ordered = [...withTemp].sort((a, b) => (b.temp_c ?? 0) - (a.temp_c ?? 0));

  const groups: { key: string; label: string; icon: React.ReactNode }[] = [
    { key: "cpu_package", label: "CPU package", icon: <Cpu size={13} /> },
    { key: "vrm", label: "VRM", icon: <Zap /> },
    { key: "motherboard", label: "Motherboard", icon: <Server size={13} /> },
    { key: "nvme", label: "NVMe SSD", icon: <HardDrive size={13} /> },
  ];

  return (
    <BentoCard span="wp-span-6" id="card-thermals" delay={0.06}>
      <CardHeader
        title="Component & GPU Thermals"
        icon={<Thermometer size={17} />}
        kicker={th.status === "ok" ? `${th.data.chips?.length ?? 0} sensor groups · ${th.source}` : "lm-sensors / hwmon"}
        right={
          <StatusPill
            tone={thermalTone(th.data?.peaks?.cpu_package ?? null)}
            text={th.status === "ok" ? `MAX ${num(ordered.length ? Math.max(...ordered.map((s) => s.temp_c ?? 0)) : null, 1)}°C` : collectorStatusLabel(th.status, th.reason)}
            pulse={th.status === "ok"}
          />
        }
      />
      {th.status !== "ok" && (
        <CollectorNotice status={th.status} source={th.source} message={th.message} attempted={th.attempted} reason={th.reason} />
      )}
      {th.status === "ok" && (
        <>
          <div className="wp-col wp-col--2to4 gap-2.5">
            {groups.map((g) => {
              const items = ordered.filter((s) => s.category === g.key);
              const peak = items.length ? items[0].temp_c! : null;
              return (
                <div key={g.key} className="neu-inset flex flex-col gap-1 p-3">
                  <span className="label flex items-center gap-1.5">
                    {g.icon}
                    {g.label}
                  </span>
                  <span
                    className="kpi text-[1.3rem]"
                    style={{ color: peak === null ? "var(--ink-3)" : `var(--c-${thermalTone(peak) === "idle" ? "idle" : thermalTone(peak)})` }}
                  >
                    {peak === null ? "—" : `${num(peak, 1)}°`}
                  </span>
                  <span className="num text-[0.62rem] font-bold ink-3">
                    {items.length ? `${items.length} sensor${items.length > 1 ? "s" : ""}` : "no sensor"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="mt-4 wp-col wp-col--2 gap-2">
            {ordered.slice(0, 9).map((s) => {
              const series = pulse.series(nodeId, `thermal.${slug(s.chip)}.${slug(s.label)}`);
              const tone = sensorTone(s.temp_c, s.high_c, s.critical_c);
              return (
                <div key={`${s.chip}-${s.label}`} className="neu-tile grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-[0.78rem] font-extrabold">{s.label}</p>
                    <p className="num truncate text-[0.65rem] font-bold ink-3">
                      {s.category}
                      {s.high_c ? ` · high ${num(s.high_c, 0)}°` : ""}
                      {s.critical_c ? ` · crit ${num(s.critical_c, 0)}°` : ""}
                      {series.length ? ` · ${series.length} pts` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    /* the sparkline is counter-text: it disappears on a
                       surface too narrow to show it beside the reading */
                    <Sparkline points={series} tone={tone} height={30} className="wp-hide-narrow w-24" />
                    <span className="kpi text-right text-[1.05rem]" style={{ color: `var(--c-${tone})` }}>
                      {num(s.temp_c, 1)}°
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          {th.message && <p className="mt-3 text-[0.7rem] font-bold ink-3">{th.message}</p>}
        </>
      )}
    </BentoCard>
  );
}

function slug(value: string): string {
  return (value || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
}
