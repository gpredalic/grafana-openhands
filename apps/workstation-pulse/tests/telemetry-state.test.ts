/* Health/threshold wiring: the collector evaluates rules and publishes its
   threshold table, and the presentation layer must follow it rather than
   re-deriving its own numbers. */
import { beforeEach, describe, expect, it } from "vitest";

import {
  cpuTone,
  diskTone,
  memTone,
  swapTone,
  sensorTone,
  setThresholds,
  severityTone,
  thermalTone,
  thresholds,
  vramTone,
} from "../src/shared/lib/format";
import { pulse } from "../src/shared/lib/store";

const baseTick = {
  snapshots: {} as Record<string, unknown>,
  series: {} as Record<string, unknown>,
  health: {} as Record<string, unknown>,
  thresholds: undefined as undefined | Record<string, number>,
  nodes: 1,
  clients: 1,
  tick_seconds: 1.5,
  history_seconds: 1800,
  backfill_seconds: 86400,
  window_seconds: 900,
  resolution: "full" as const,
};

describe("threshold table is server-owned", () => {
  beforeEach(() => setThresholds(undefined));

  it("uses the mirrored defaults before any frame lands", () => {
    expect(thermalTone(75)).toBe("warn");
    expect(thermalTone(90)).toBe("crit");
  });

  it("adopts the table the collector publishes", () => {
    setThresholds({ thermal_warn: 40, thermal_crit: 50 });
    expect(thermalTone(45)).toBe("warn");
    expect(thermalTone(55)).toBe("crit");
    // and the table stays readable for drawing threshold markers
    expect(thresholds().thermal_crit).toBe(50);
  });

  it("ignores a tick that carries no table", () => {
    setThresholds({ mem_crit: 60 });
    pulse.applyTick({ ...baseTick, thresholds: undefined } as never);
    expect(memTone(70)).toBe("crit");
  });

  it("replaces the table, so a previously connected collector cannot leak in", () => {
    setThresholds({ thermal_crit: 30 });
    expect(thermalTone(40)).toBe("crit");
    setThresholds({ mem_warn: 10 }); // a different server's table
    expect(thermalTone(40)).toBe("ok"); // thermal_crit is back to the default
    expect(memTone(20)).toBe("warn"); // mem_warn moved, mem_crit stayed default
  });

  it("gives each metric family its own band, so CPU/memory/disk do not share one ad-hoc pair", () => {
    // 85% is a warn for memory and disk but fine for CPU utilisation: one
    // shared "load" helper could not express that, which is why the families
    // are separate even when two of them happen to carry the same number.
    expect(memTone(85)).toBe("warn");
    expect(cpuTone(85)).toBe("ok");
    expect(diskTone(85)).toBe("warn");
    expect(swapTone(85)).toBe("crit");
  });

  it("per-sensor limits from lm-sensors win over the shared thermal band", () => {
    expect(sensorTone(95, 60, 100)).toBe("warn");
    expect(sensorTone(95, 60, 90)).toBe("crit");
    expect(sensorTone(95, null, null)).toBe("crit");
  });

  it("unknown values read as idle, not as zero-load green", () => {
    expect(thermalTone(null)).toBe("idle");
    expect(vramTone(undefined)).toBe("idle");
    expect(cpuTone(Number.NaN)).toBe("idle");
  });

  it("maps server severity onto the palette", () => {
    expect(severityTone("crit")).toBe("crit");
    expect(severityTone("warn")).toBe("warn");
    expect(severityTone(undefined)).toBe("ok");
  });
});

describe("health arrives with the tick", () => {
  it("publishes the server-evaluated health map", () => {
    pulse.applyTick({
      ...baseTick,
      health: {
        "test-node": {
          severity: "crit",
          age_seconds: 1.2,
          alerts: [{ rule: "thermal", metric: "thermal.cpu", severity: "crit", label: "CPU", value: 94, warn: 70, crit: 88, unit: "C" }],
        },
      },
    } as never);
    expect(pulse.health["test-node"].severity).toBe("crit");
    expect(pulse.health["test-node"].alerts).toHaveLength(1);
  });

  it("bumps healthVersion so the alert centre re-renders even when the node count is unchanged", () => {
    const before = pulse.healthVersion;
    pulse.applyTick({ ...baseTick, health: { a: { severity: "ok", alerts: [], age_seconds: 0 } } } as never);
    pulse.applyTick({ ...baseTick, health: { a: { severity: "crit", alerts: [
      { rule: "disk", metric: "disk./", severity: "crit", label: "/", value: 97, warn: 80, crit: 90, unit: "%" },
    ] } } } as never);
    expect(pulse.healthVersion).toBeGreaterThan(before + 1);
    expect(pulse.health.a.severity).toBe("crit");
  });

  it("reports the retention and resolution the server is actually serving", () => {
    pulse.applyHello({ tick_seconds: 2, history_seconds: 1800, backfill_seconds: 86400,
                       window: 21600, backfill: { n: { resolution: "coarse", points: {} } } } as never);
    const link = pulse;
    expect(link.historySeconds).toBe(1800);
    expect(link.backfillSeconds).toBe(86400);
    expect(link.windowSeconds).toBe(21600);
    expect(link.resolution).toBe("coarse");
  });
});

/* The fleet strip used to count `enabled` and call it "collecting", so three
   enabled nodes with two unreachable still read "3 collecting". The backend
   measures which nodes actually reported on the frame it just broadcast, and the
   strip has to show that number instead. */
describe("fleet coverage comes from the server", () => {
  it("carries the coverage block off a tick into the link state", () => {
    pulse.applyTick({
      ...baseTick,
      snapshots: { a: { ts: Date.now() / 1000, sections: {} } },
      coverage: { enabled: 3, collected: 3, live: 1, live_nodes: ["a"], silent_nodes: ["b", "c"] },
    } as never);
    expect(pulse.coverage).toMatchObject({ enabled: 3, live: 1, silent_nodes: ["b", "c"] });
  });

  it("keeps the last known coverage when a frame omits it", () => {
    pulse.applyTick({
      ...baseTick,
      coverage: { enabled: 2, collected: 2, live: 2, live_nodes: ["a", "b"], silent_nodes: [] },
    } as never);
    pulse.applyTick({ ...baseTick } as never);
    expect(pulse.coverage?.live).toBe(2);
  });

  it("drops coverage on reset, so a new connection cannot inherit it", () => {
    pulse.applyTick({
      ...baseTick,
      coverage: { enabled: 3, collected: 3, live: 1, live_nodes: ["a"], silent_nodes: ["b", "c"] },
    } as never);
    expect(pulse.coverage?.live).toBe(1);
    // mount.tsx resets between mounts; a leftover "1/3 reporting" from the
    // previous collector would be an unmeasured claim on the next one.
    pulse.reset();
    expect(pulse.coverage).toBeNull();
    expect(pulse.link).toBe("connecting");
    expect(pulse.lastTickAt).toBe(0);
  });
});
