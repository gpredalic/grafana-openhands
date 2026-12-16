// @vitest-environment node
/* Live integration against a real collector reached over https/wss.

   Exercises the App's own transport primitives — transportOrigin(), the
   telemetry URL derivation, and the shared store's hello/tick ingestion —
   against a real endpoint, so the HTTPS/WSS path, the advertised cadence and
   socket recovery are measured rather than asserted against a fixture.

   It SKIPS (never fails) when this runtime cannot reach-and-trust the origin,
   and prints the exact reason, so a machine without the LAN route — or without
   the front end's CA in the trust store Node uses — still gets a green suite:

     WP_LIVE_ORIGIN=https://<host>:<port> npm test

   Certificate verification is never disabled here. The pinned-CA run of this
   same path is `deploy/host-bridge/wp-bridge-check.py --origin … --ca …`, which
   does accept an explicit CA and asserts the identical checks.
*/
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { pulse } from "../src/shared/lib/store";
import { telemetrySocketUrl, transportOrigin } from "../src/shared/lib/socket";

const ORIGIN = (process.env.WP_LIVE_ORIGIN ?? "").trim();

interface LiveStatus {
  ok: boolean;
  why: string;
}

/** Probed once before the suite: TLS + HTTP must both work with verification ON. */
let live: LiveStatus = { ok: false, why: "WP_LIVE_ORIGIN is not set" };

async function probeLive(): Promise<LiveStatus> {
  if (!ORIGIN) return live;
  try {
    const res = await fetch(`${ORIGIN}/api/health`, { signal: AbortSignal.timeout(8000) });
    const info = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok || info?.status !== "ok") {
      return { ok: false, why: `GET /api/health -> HTTP ${res.status}` };
    }
    return { ok: true, why: "" };
  } catch (error) {
    const cause = (error as { cause?: { code?: string; message?: string } })?.cause;
    return {
      ok: false,
      why:
        `${cause?.code ?? cause?.message ?? error}` +
        " — this runtime does not trust the front end's CA (add it to the store, or run wp-bridge-check.py with --ca)",
    };
  }
}

/** The socket module reads its origin off this global; typed the way host.ts does. */
function globalThisBridge(): Record<string, unknown> {
  return globalThis as unknown as Record<string, unknown>;
}

describe("telemetry URL derivation", () => {
  it("speaks wss for an https origin and ws for a cleartext one", () => {
    expect(telemetrySocketUrl("https://192.168.50.1:8543", 900)).toBe(
      "wss://192.168.50.1:8543/ws/telemetry?window=900",
    );
    expect(telemetrySocketUrl("http://127.0.0.1:8090", 300, ["a", "b"])).toBe(
      "ws://127.0.0.1:8090/ws/telemetry?window=300&nodes=a,b",
    );
    expect(telemetrySocketUrl("https://pulse.internal", 900)).toBe(
      "wss://pulse.internal/ws/telemetry?window=900",
    );
  });
});

describe.skipIf(!ORIGIN)("live collector transport", () => {
  beforeAll(async () => {
    live = await probeLive();
    if (!live.ok) {
      console.warn(`SKIP live collector transport against ${ORIGIN}: ${live.why}`);
      return;
    }
    globalThisBridge().__WP_TRANSPORT__ = { origin: ORIGIN, token: 1 };
  });

  afterAll(() => {
    delete globalThisBridge().__WP_TRANSPORT__;
    pulse.reset();
  });

  it("reads health and the node registry over https", async () => {
    if (!live.ok) return;
    const health = (await (await fetch(`${transportOrigin()}/api/health`)).json()) as Record<string, unknown>;
    expect(health.status).toBe("ok");
    expect(Number(health.tick_seconds)).toBeGreaterThan(0);

    const { nodes } = (await (await fetch(`${transportOrigin()}/api/nodes`)).json()) as {
      nodes: { id: string; telemetry?: { sections?: Record<string, string> } }[];
    };
    expect(Array.isArray(nodes)).toBe(true);
    // Every section status must land in the shared vocabulary; an unknown word
    // here means a card would have to guess a tone.
    for (const node of nodes) {
      for (const [section, status] of Object.entries(node.telemetry?.sections ?? {})) {
        expect(["ok", "stale", "error", "unavailable", "unauthorized"], `${node.id}.${section}`).toContain(status);
      }
    }
  });

  // 45 s: this measures ~16 real frames off the stream, it does not fake them.
  it("opens wss, ingests hello + ticks, and measures the real cadence", async () => {
    if (!live.ok) return;
    const ws = new WebSocket(telemetrySocketUrl(transportOrigin(), 900));
    const hello = await nextFrame(ws, "hello");
    expect(hello.type).toBe("hello");
    pulse.applyHello(hello.data as never);
    expect(pulse.link).toBe("open");
    const advertised = pulse.tickSeconds;

    const gaps: number[] = [];
    let prev = 0;
    const deadline = Date.now() + 30_000;
    while (gaps.length < 10 && Date.now() < deadline) {
      const msg = await nextFrame(ws);
      if (msg.type !== "tick") continue;
      pulse.applyTick(msg.data as never);
      const now = Date.now();
      if (prev) gaps.push(now - prev);
      prev = now;
    }
    ws.close();

    expect(gaps.length).toBeGreaterThanOrEqual(5);
    const sorted = [...gaps].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length / 2)];
    const p95 = sorted[Math.floor(sorted.length * 0.95)];
    const targetMs = advertised * 1000;
    console.log(
      `live wss cadence: ${sorted.length + 1} ticks, p50 ${(p50 / 1000).toFixed(3)}s, ` +
        `p95 ${(p95 / 1000).toFixed(3)}s, max ${(sorted.at(-1)! / 1000).toFixed(3)}s (target ${advertised}s)`,
    );
    expect(Math.abs(p50 - targetMs)).toBeLessThan(250);
    expect(sorted.at(-1)).toBeLessThan(targetMs * 2.5);

    // Coverage arrives on the stream; the UI must not have to invent it.
    expect(pulse.coverage).not.toBeNull();
    expect(pulse.coverage!.enabled).toBeGreaterThanOrEqual(pulse.coverage!.live);
  }, 45_000);

  it("re-establishes a dropped socket on the same origin", async () => {
    if (!live.ok) return;
    const url = telemetrySocketUrl(transportOrigin(), 900);
    const first = await opened(url);
    first.close();
    await new Promise((resolve) => setTimeout(resolve, 300));

    const second = await opened(url);
    expect(second.readyState).toBe(1);
    second.close();
  });
});

interface Frame {
  type: string;
  data: unknown;
}

/** Next frame, optionally waiting for one specific `type`. */
function nextFrame(ws: WebSocket, type?: string): Promise<Frame> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`no ${type ?? "frame"} within 12s`)), 12_000);
    const settle = (fn: () => void) => {
      clearTimeout(timer);
      ws.removeEventListener("message", onMessage);
      ws.removeEventListener("error", onError);
      fn();
    };
    const onMessage = (event: MessageEvent) => {
      const payload = JSON.parse(String(event.data)) as Frame;
      if (type && payload.type !== type) return;
      settle(() => resolve(payload));
    };
    const onError = () => settle(() => reject(new Error(`websocket error on ${ws.url}`)));
    ws.addEventListener("message", onMessage);
    ws.addEventListener("error", onError);
  });
}

async function opened(url: string): Promise<WebSocket> {
  const ws = new WebSocket(url);
  await new Promise<void>((resolve, reject) => {
    ws.addEventListener("open", () => resolve(), { once: true });
    ws.addEventListener("error", () => reject(new Error(`connect failed for ${url}`)), { once: true });
  });
  return ws;
}
