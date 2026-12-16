import { Fan, MemoryStick, Zap, Cpu, Boxes } from "lucide-react";

import {
  BentoCard,
  CardHeader,
  CollectorNotice,
  LinearBar,
  Metric,
  RadialGauge,
  Sparkline,
  StatusPill,
} from "./primitives";
import {
  bytes,
  collectorStatusLabel,
  cpuTone,
  num,
  pct,
  powerTone,
  thermalTone,
  vramTone,
} from "../lib/format";
import { pulse, useNodeSlice, useSection } from "../lib/store";
import type { Gpu, GpuData } from "../lib/types";

export function GpuFarmCard({ nodeId }: { nodeId: string }) {
  const gpu = useSection<GpuData>(nodeId, "gpus");
  const slice = useNodeSlice(nodeId);
  void slice.version;

  const gpus = gpu.data?.gpus ?? [];
  const gpuCount = gpu.data?.count ?? gpus.length;
  const withCounters = gpus.filter((g) => g.temp_c !== null && g.temp_c !== undefined);
  const headline = gpu.status === "ok";

  return (
    <BentoCard span="wp-span-12" id="card-gpu" delay={0.08}>
      <CardHeader
        title="GPU Farm Thermals & Utilisation"
        icon={<Boxes size={17} />}
        kicker={
          headline
            ? `${gpuCount} × ${gpus[0]?.name ?? "GPU"} · ${gpu.source}`
            : "nvidia-smi / NVML"
        }
        right={
          <StatusPill
            tone={withCounters.length ? thermalTone(Math.max(...withCounters.map((g) => g.temp_c ?? 0))) : "idle"}
            text={headline ? `${gpuCount} LIVE` : collectorStatusLabel(gpu.status, gpu.reason)}
            pulse={headline}
          />
        }
      />

      {!headline && (
        <CollectorNotice status={gpu.status} source={gpu.source} message={gpu.message} attempted={gpu.attempted} reason={gpu.reason} />
      )}

      {headline && (
        <>
          <div className="wp-col wp-col--3 gap-3">
            {withCounters.length === 0 ? (
              <div className="neu-inset flex h-full flex-col justify-center gap-2 p-4">
                <span className="label">no live GPU counters</span>
                <p className="text-[0.8rem] font-extrabold" style={{ color: "var(--c-warn)" }}>
                  {gpus.length} GPUs identified
                </p>
                <p className="text-[0.7rem] font-bold ink-3">
                  temperature, VRAM, wattage and fan need <span className="font-mono">nvidia-smi</span> (or NVML access)
                  on the machine that owns the devices — run the host-agent there and they appear automatically.
                </p>
              </div>
            ) : (
              <RadialGauge
                value={gpu.data.max_temp_c ?? 0}
                max={110}
                label="hottest GPU"
                unit="°C"
                size={124}
                tone={thermalTone(gpu.data.max_temp_c)}
                digits={0}
                sublabel={`${gpu.data.count} devices`}
              />
            )}
            <div className="wp-span-2 wp-col wp-col--2 gap-3">
              <div className="neu-inset flex flex-col justify-center gap-1 p-3">
                <span className="label flex items-center gap-1.5">
                  <Zap size={12} /> total draw
                </span>
                <span className="kpi ink-live" style={{ fontSize: "var(--wp-kpi-size, 1.5rem)" }}>{num(gpu.data.total_power_w, 1)}<span className="ml-1 text-[0.7rem] font-bold ink-3">W</span></span>
                <Sparkline points={pulse.series(nodeId, "gpu.total_power_w")} tone="live" height={34} min={0} />
              </div>
              <div className="neu-inset flex flex-col justify-center gap-1 p-3">
                <span className="label flex items-center gap-1.5">
                  <Cpu size={12} /> avg utilisation
                </span>
                <span className="kpi ink-ok" style={{ fontSize: "var(--wp-kpi-size, 1.5rem)" }}>{num(gpu.data.avg_util_percent, 1)}<span className="ml-1 text-[0.7rem] font-bold ink-3">%</span></span>
                <Sparkline points={pulse.series(nodeId, "gpu.avg_util")} tone="ok" height={34} min={0} max={100} />
              </div>
              <div className="wp-span-2">
                <Metric
                  value={`${withCounters.length}/${gpus.length}`}
                  unit="with counters"
                  label={gpu.message ? `notice: ${gpu.message}` : "temperature, VRAM, wattage, fan and util streaming"}
                  tone={withCounters.length ? "ok" : "warn"}
                />
              </div>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {gpus.map((g) => (
              <GpuTile key={g.index} gpu={g} nodeId={nodeId} />
            ))}
          </div>
        </>
      )}
    </BentoCard>
  );
}

function GpuTile({ gpu, nodeId }: { gpu: Gpu; nodeId: string }) {
  const id = gpu.index;
  const tempSeries = pulse.series(nodeId, `gpu.${id}.temp_c`);
  const utilSeries = pulse.series(nodeId, `gpu.${id}.util`);
  const powerSeries = pulse.series(nodeId, `gpu.${id}.power_w`);
  const summary = pulse.slice(nodeId).summary;
  const hasCounters = gpu.temp_c !== null && gpu.temp_c !== undefined;
  const tone = thermalTone(gpu.temp_c);

  return (
    <div className="neu-inset p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="num rounded-full px-2 py-0.5 text-[0.62rem] font-extrabold neu-tile">GPU {id}</span>
          <span className="text-[0.82rem] font-extrabold">{gpu.name}</span>
          {gpu.source && <span className="label">{gpu.source}</span>}
        </div>
        <div className="flex items-center gap-3">
          {hasCounters ? (
            <>
              <span className="kpi text-[1.15rem]" style={{ color: `var(--c-${tone})` }}>
                {num(gpu.temp_c, 0)}°C
              </span>
              {gpu.fan_percent !== null && gpu.fan_percent !== undefined && (
                <span className="flex items-center gap-1 num text-[0.7rem] font-bold ink-3">
                  <Fan size={12} /> {num(gpu.fan_percent, 0)}%
                </span>
              )}
            </>
          ) : (
            <span className="label">counters unavailable</span>
          )}
        </div>
      </div>

      {hasCounters ? (
        <div className="wp-col wp-col--2 gap-3">
          <div>
            <LinearBar
              value={gpu.util_percent ?? 0}
              tone={cpuTone(gpu.util_percent)}
              height={7}
              label="util"
              right={`${num(gpu.util_percent, 0)}%`}
            />
            <div className="mt-2">
              <LinearBar
                value={gpu.mem_percent ?? 0}
                tone={vramTone(gpu.mem_percent)}
                height={7}
                label={`VRAM ${num(gpu.mem_used_mib, 0)} / ${num(gpu.mem_total_mib, 0)} MiB`}
                right={pct(gpu.mem_percent, 0)}
              />
            </div>
            <p className="num mt-2 text-[0.65rem] font-bold ink-3">
              {gpu.power_w !== null ? `${num(gpu.power_w, 1)} W${gpu.power_limit_w ? ` / ${num(gpu.power_limit_w, 0)} W cap` : ""}` : "power n/a"}
              {gpu.sm_clock_mhz ? ` · ${num(gpu.sm_clock_mhz, 0)} MHz` : ""}
              {gpu.sm_clock_max_mhz ? ` max` : ""}
              {gpu.mem_temp_c ? ` · mem ${num(gpu.mem_temp_c, 0)}°C` : ""}
              {gpu.pcie_gen ? ` · PCIe gen${num(gpu.pcie_gen, 0)}×${num(gpu.pcie_width, 0)}` : ""}
            </p>
          </div>
          <div className="wp-span-2 wp-col wp-col--3 gap-2">
            <MiniGraph label="temp °C" points={tempSeries} tone={tone} latest={gpu.temp_c} />
            <MiniGraph label="util %" points={utilSeries} tone={cpuTone(gpu.util_percent)} latest={gpu.util_percent} />
            <MiniGraph label="power W" points={powerSeries} tone={powerTone(gpu.power_w)} latest={gpu.power_w} />
          </div>
        </div>
      ) : (
        <p className="num mt-2 break-all text-[0.68rem] font-bold ink-3">
          {gpu.bus ? `PCIe ${gpu.bus}` : ""}
          {gpu.pcie_gen ? ` · gen${num(gpu.pcie_gen, 0)}x${num(gpu.pcie_width ?? 0, 0)}` : ""}
          {gpu.uuid ? ` · ${gpu.uuid}` : ""}
          {gpu.driver_version ? ` · driver ${gpu.driver_version}` : ""}
          {gpu.power_state ? ` · ${gpu.power_state}` : ""}
          {summary[`gpu.${id}.temp_c`] ? " · counters streaming" : ""}
        </p>
      )}
    </div>
  );
}

function MiniGraph({
  label,
  points,
  tone,
  latest,
}: {
  label: string;
  points: [number, number][];
  tone: "ok" | "warn" | "crit" | "live" | "idle";
  latest: number | null | undefined;
}) {
  return (
    <div className="neu-tile p-2">
      <div className="flex items-baseline justify-between">
        <span className="label">{label}</span>
        <span className="num text-[0.72rem] font-extrabold">{num(latest, 0)}</span>
      </div>
      <Sparkline points={points} tone={tone} height={30} className="mt-1" />
    </div>
  );
}


export function BmcHealthCard({ nodeId }: { nodeId: string }) {
  const bmc = useSection<import("../lib/types").BmcData>(nodeId, "bmc");
  const slice = useNodeSlice(nodeId);
  void slice.version;
  const data = bmc.data;
  const fans = data?.fans ?? [];
  const temps = data?.temperatures ?? [];
  const power = data?.power ?? [];
  const summary = data?.summary;
  const healthTone = summary?.health === "critical" ? "crit" : summary?.health === "warning" ? "warn" : summary ? "ok" : "idle";

  return (
    <BentoCard span="wp-span-4" id="card-bmc" delay={0.1}>
      <CardHeader
        title="BMC / IPMI Hardware Health"
        icon={<ShieldIcon />}
        kicker={bmc.status === "ok" ? `${bmc.source} · ${data.config?.host || data.config?.redfish_url || ""}` : "ipmitool / Redfish"}
        right={<StatusPill tone={healthTone} text={bmc.status === "ok" ? (summary?.health ?? "ok").toUpperCase() : collectorStatusLabel(bmc.status, bmc.reason)} pulse={bmc.status === "ok"} />}
      />

      {bmc.status !== "ok" && (
        <CollectorNotice status={bmc.status} source={bmc.source} message={bmc.message} attempted={bmc.attempted} reason={bmc.reason} />
      )}

      {bmc.status === "ok" && (
        <>
          <div className="wp-col wp-col--2 gap-3">
            <RadialGauge
              value={summary?.temp_max_c ?? 0}
              max={100}
              label="max BMC temp"
              unit="°C"
              size={112}
              tone={thermalTone(summary?.temp_max_c)}
              digits={1}
              sublabel={`${summary?.temp_count ?? 0} sensors`}
            />
            <div className="flex flex-col gap-2">
              <div className="neu-inset p-3">
                <span className="label flex items-center gap-1.5">
                  <Zap size={12} /> system power
                </span>
                <p className="kpi mt-1 text-[1.3rem] ink-live">
                  {summary?.power_total_w ? num(summary.power_total_w, 0) : "—"}
                  <span className="ml-1 text-[0.68rem] font-bold ink-3">W</span>
                </p>
                <Sparkline points={pulse.series(nodeId, "bmc.power_total_w")} tone="live" height={26} min={0} />
              </div>
              <div className="neu-inset p-3">
                <span className="label flex items-center gap-1.5">
                  <Fan size={12} /> fan floor
                </span>
                <p className="kpi mt-1 text-[1.3rem] ink-ok">
                  {summary?.fan_min_rpm ? num(summary.fan_min_rpm, 0) : "—"}
                  <span className="ml-1 text-[0.68rem] font-bold ink-3">RPM</span>
                </p>
                <Sparkline points={pulse.series(nodeId, "bmc.fan_min_rpm")} tone="ok" height={26} min={0} />
              </div>
            </div>
          </div>

          {fans.length > 0 && (
            <div className="mt-4">
              <span className="label">Fan rails (live RPM)</span>
              <div className="wp-col wp-col--2to3 mt-2 gap-2">
                {fans.slice(0, 12).map((f) => {
                  const series = pulse.series(nodeId, `bmc.fan.${slug(f.name)}.rpm`);
                  const max = Math.max(3000, ...fans.map((x) => x.value ?? 0));
                  return (
                    <div key={f.name} className="neu-tile p-2.5">
                      <div className="flex items-baseline justify-between gap-1">
                        <span className="truncate text-[0.68rem] font-extrabold">{f.name}</span>
                        <span className="num text-[0.72rem] font-extrabold">{f.value === null ? "—" : num(f.value, 0)}</span>
                      </div>
                      <div className="mt-1.5">
                        <LinearBar value={f.value ?? 0} max={max} tone={f.state && f.state !== "ok" && f.state !== "ns" ? "warn" : "ok"} height={5} />
                      </div>
                      <p className="num mt-1 text-[0.6rem] font-bold ink-3">{f.unit || "RPM"} · {series.length} pts</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {temps.length > 0 && (
            <div className="mt-4">
              <span className="label">Inlet / exhaust / VRM temps</span>
              <div className="mt-2 space-y-1.5">
                {temps.slice(0, 8).map((t) => (
                  <div key={t.name} className="neu-tile flex items-center justify-between gap-3 px-3 py-2">
                    <span className="truncate text-[0.72rem] font-extrabold">{t.name}</span>
                    <span className="flex items-center gap-2">
                      <Sparkline points={pulse.series(nodeId, `bmc.temp.${slug(t.name)}.c`)} tone={thermalTone(t.value)} height={22} className="w-20" />
                      <span className="kpi w-14 text-right text-[0.95rem]" style={{ color: `var(--c-${thermalTone(t.value)})` }}>
                        {t.value === null ? "—" : num(t.value, 1)}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {power.length > 0 && (
            <div className="wp-col wp-col--2to3 mt-4 gap-2">
              {power.slice(0, 6).map((p) => (
                <div key={p.name} className="neu-tile p-2.5">
                  <span className="label truncate">{p.name}</span>
                  <p className="kpi mt-1 text-[1rem]">
                    {p.value === null ? p.raw : num(p.value, 0)}
                    <span className="ml-1 text-[0.62rem] font-bold ink-3">{p.unit}</span>
                  </p>
                </div>
              ))}
            </div>
          )}

          {Object.keys(data.health ?? {}).length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {Object.entries(data.health ?? {})
                .filter(([, v]) => v)
                .slice(0, 8)
                .map(([k, v]) => (
                  <span key={k} className="num rounded-full neu-tile px-2.5 py-1 text-[0.62rem] font-bold">
                    <span className="ink-3">{k.replace(/_/g, " ")}:</span> {String(v)}
                  </span>
                ))}
            </div>
          )}
        </>
      )}
    </BentoCard>
  );
}

function ShieldIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12h2l1-3 2 6 1-3h2" />
    </svg>
  );
}

function slug(value: string): string {
  return (value || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
}

export function bmcBytes(v: number) {
  return bytes(v, 1);
}

export function MemoryTile({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="neu-tile flex items-center gap-2 p-3">
      <MemoryStick size={15} className="ink-2" />
      <div>
        <p className="label">{label}</p>
        <p className="num text-[0.85rem] font-extrabold">{value === null ? "—" : bytes(value, 1)}</p>
      </div>
    </div>
  );
}
