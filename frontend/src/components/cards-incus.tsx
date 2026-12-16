import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Box, Check, RefreshCw, Play, Square, Tag } from "lucide-react";

import { BentoCard, CardHeader, CollectorNotice, LinearBar, Sparkline, StatusPill } from "./primitives";
import { ago, bytes, collectorStatusLabel, num } from "../lib/format";
import { pulse, useNodeSlice, useSection } from "../lib/store";
import { api } from "../lib/socket";
import type { IncusData, IncusInstance } from "../lib/types";

type ActionName = "start" | "stop" | "restart" | "poweroff" | "snapshot";

const ACTIONS: { action: ActionName; label: string; icon: React.ReactNode; tone: string }[] = [
  { action: "start", label: "Start", icon: <Play size={12} />, tone: "var(--c-ok)" },
  { action: "restart", label: "Restart", icon: <RefreshCw size={12} />, tone: "var(--c-live)" },
  { action: "stop", label: "Stop", icon: <Square size={12} />, tone: "var(--c-crit)" },
  { action: "snapshot", label: "Snap", icon: <Tag size={12} />, tone: "var(--c-warn)" },
];

export function IncusSection({
  nodeId,
  nodeMode,
  onRefresh,
}: {
  nodeId: string;
  nodeMode: string;
  onRefresh?: () => void;
}) {
  const incus = useSection<IncusData>(nodeId, "incus");
  const slice = useNodeSlice(nodeId);
  void slice.version;
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);
  const instances = incus.data?.instances ?? [];
  const summary = incus.data?.summary;
  const remoteManaged = nodeMode === "agent_push" || nodeMode === "agent_poll";

  async function act(inst: IncusInstance, action: ActionName) {
    const key = `${inst.name}:${action}`;
    setBusy(key);
    setToast(null);
    try {
      const res = await api<{ ok: boolean; output: string }>(`/api/incus/${nodeId}/${inst.name}/${action}`, {
        method: "POST",
        body: "{}",
      });
      setToast({ ok: true, text: `${action} ${inst.name} — ${res.output.slice(0, 90)}` });
    } catch (err) {
      setToast({ ok: false, text: `${action} ${inst.name}: ${(err as Error).message}` });
    } finally {
      setBusy(null);
      onRefresh?.();
      setTimeout(() => setToast(null), 6000);
    }
  }

  return (
    <BentoCard span="wp-span-8" id="card-incus" delay={0.05}>
      <CardHeader
        title="Incus Containers & Virtual Machines"
        icon={<Box size={17} />}
        kicker={
          incus.status === "ok"
            ? `${summary.total ?? instances.length} instances · ${summary.running ?? 0} running · ${summary.snapshots ?? 0} snapshots · ${incus.source}`
            : "incus list --format=json"
        }
        right={
          <StatusPill
            tone={incus.status === "ok" ? "live" : "idle"}
            text={incus.status === "ok" ? `${summary.running ?? 0}/${summary.total ?? instances.length} UP` : collectorStatusLabel(incus.status, incus.reason)}
            pulse={incus.status === "ok"}
          />
        }
      />

      {incus.status !== "ok" && (
        <CollectorNotice status={incus.status} source={incus.source} message={incus.message} attempted={incus.attempted} reason={incus.reason} />
      )}

      {incus.status === "ok" && (
        <>
          <div className="wp-col wp-col--2to4 mb-4 gap-2.5">
            <Stat label="running" value={String(summary.running ?? 0)} tone="var(--c-ok)" />
            <Stat label="stopped" value={String(summary.stopped ?? 0)} tone="var(--c-idle)" />
            <Stat label="memory in use" value={bytes(summary.memory_bytes, 1)} tone="var(--c-live)" />
            <Stat
              label="containers / vms"
              value={`${summary.containers ?? 0} / ${summary.virtual_machines ?? 0}`}
              tone="var(--c-warn)"
            />
          </div>

          {remoteManaged && (
            <p className="mb-3 flex items-start gap-2 rounded-[14px] p-3 text-[0.72rem] font-bold neu-inset" style={{ color: "var(--ink-2)" }}>
              <AlertTriangle size={14} className="mt-0.5 shrink-0" style={{ color: "var(--c-warn)" }} />
              {nodeId} is monitored through host-agent.py, so lifecycle buttons are disabled here. Run the
              action on the host (<span className="font-mono">incus {`{action}`} {`{name}`}</span>) or switch the
              node to SSH mode to enable them.
            </p>
          )}

          <div className="wp-col wp-col--2 gap-3">
            {instances.map((inst) => {
              const memSeries = pulse.series(nodeId, `incus.${slug(inst.name)}.mem_bytes`);
              const cpuSeries = pulse.series(nodeId, `incus.${slug(inst.name)}.cpu_seconds`);
              const cap = parseLimit(inst.limits_memory);
              const status = (inst.status ?? "UNKNOWN").toUpperCase();
              const running = status === "RUNNING";
              return (
                <motion.div
                  key={inst.name}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="neu-inset flex flex-col gap-3 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[0.95rem] font-extrabold">{inst.name}</p>
                      <p className="num mt-0.5 truncate text-[0.66rem] font-bold ink-3">
                        {inst.type === "virtual-machine" ? "VM" : "container"} · {inst.architecture ?? "—"} · {inst.project}
                        {inst.limits_cpu ? ` · ${inst.limits_cpu} vCPU` : ""}
                      </p>
                    </div>
                    <StatusPill tone={running ? "ok" : "idle"} text={status} pulse={running} />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(inst.ipv4 ?? []).slice(0, 2).map((ip) => (
                      <span key={ip} className="num rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold">
                        v4 {ip}
                      </span>
                    ))}
                    {(inst.ipv6 ?? []).slice(0, 1).map((ip) => (
                      <span key={ip} className="num truncate rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold">
                        v6 {ip.slice(0, 18)}…
                      </span>
                    ))}
                    <span className="num rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold ink-3">
                      {inst.snapshots ?? 0} snap{(inst.snapshots ?? 0) === 1 ? "" : "s"}
                    </span>
                    {inst.gpu_devices?.length ? (
                      <span className="num rounded-full neu-tile px-2 py-0.5 text-[0.62rem] font-bold" style={{ color: "var(--c-warn)" }}>
                        {inst.gpu_devices.length} gpu dev
                      </span>
                    ) : null}
                  </div>

                  <div className="wp-col wp-col--2 gap-3">
                    <div>
                      <LinearBar
                        value={inst.memory_usage_bytes ?? 0}
                        max={cap ?? Math.max(1, ...memSeries.map((p) => p[1])) * 1.2}
                        tone={running ? "live" : "idle"}
                        height={6}
                        label="live memory"
                        right={inst.memory_usage_bytes === null ? "n/a" : bytes(inst.memory_usage_bytes, 1)}
                      />
                      <p className="num mt-1.5 text-[0.62rem] font-bold ink-3">
                        {inst.limits_memory ? `limit ${inst.limits_memory}` : "no memory limit"}
                        {inst.cpu_seconds !== null && inst.cpu_seconds !== undefined
                          ? ` · cpu ${num(inst.cpu_seconds / 1e9, 1)}s`
                          : ""}
                      </p>
                    </div>
                    <div className="neu-tile p-2">
                      <div className="flex items-baseline justify-between">
                        <span className="label">memory trend</span>
                        <span className="num text-[0.62rem] font-bold ink-3">{memSeries.length} pts</span>
                      </div>
                      <Sparkline points={memSeries} tone="live" height={34} min={0} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-1.5">
                      {ACTIONS.map((a) => {
                        const disabled =
                          remoteManaged ||
                          busy !== null ||
                          (a.action === "start" && running) ||
                          ((a.action === "stop" || a.action === "restart") && !running);
                        return (
                          <button
                            key={a.action}
                            disabled={disabled}
                            onClick={() => act(inst, a.action)}
                            className="neu-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[0.68rem] font-extrabold"
                            style={{ color: disabled ? "var(--ink-3)" : a.tone }}
                          >
                            {busy === `${inst.name}:${a.action}` ? (
                              <RefreshCw size={12} className="spin-slow" />
                            ) : (
                              a.icon
                            )}
                            {a.label}
                          </button>
                        );
                      })}
                    </div>
                    <span className="num text-[0.62rem] font-bold ink-3">
                      {cpuSeries.length ? `Δcpu ${num((cpuSeries[cpuSeries.length - 1]?.[1] ?? 0) / 1e9, 1)}s` : ""}
                      {inst.created_at ? ` · created ${inst.created_at.slice(0, 10)}` : ""}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="mt-4 flex items-center gap-2 rounded-[16px] p-3 text-[0.75rem] font-extrabold neu-tile"
                style={{ color: toast.ok ? "var(--c-ok)" : "var(--c-crit)" }}
              >
                {toast.ok ? <Check size={14} /> : <AlertTriangle size={14} />}
                <span className="min-w-0 break-words" style={{ color: "var(--ink-2)" }}>
                  {toast.text}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </BentoCard>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="neu-inset p-3">
      <p className="kpi text-[1.15rem]" style={{ color: tone }}>
        {value}
      </p>
      <p className="label mt-0.5">{label}</p>
    </div>
  );
}

function parseLimit(limit?: string | null): number | null {
  if (!limit) return null;
  const m = /^(\d+(?:\.\d+)?)\s*([KMGT]?i?B)$/i.exec(limit.trim());
  if (!m) return null;
  const mult: Record<string, number> = {
    b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3, tb: 1024 ** 4,
    kib: 1024, mib: 1024 ** 2, gib: 1024 ** 3, tib: 1024 ** 4,
  };
  return Number(m[1]) * (mult[m[2].toLowerCase()] ?? 1);
}

function slug(value: string): string {
  return (value || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 64);
}

export function IncusFooter({ nodeId }: { nodeId: string }) {
  const incus = useSection<IncusData>(nodeId, "incus");
  const slice = useNodeSlice(nodeId);
  const total = incus.data?.instances?.length ?? 0;
  if (!total) return null;
  return (
    <p className="num mt-3 text-[0.65rem] font-bold ink-3">
      {total} instances from {incus.source || "incus"} · last frame {ago(slice.snapshot?.ts)}
    </p>
  );
}
