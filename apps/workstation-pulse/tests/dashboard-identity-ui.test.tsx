/* A node card must name the machine it actually measured.

   `local` mode reads whatever host the collector process runs on, and a node id
   is only a label: in the live deployment the node called test-node
   is fed by a collector running inside the vibe-workspace container, reporting
   hostname `vibe-workspace` in its own payload. Rendering the id alone lets a
   container's numbers masquerade as the Blackwell box's, so the pipeline card
   shows the measured hostname rather than "agent n/a".
*/
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";

import Dashboard from "../src/app/Dashboard";
import { pulse } from "../src/shared/lib/store";
import type { NodeSnapshot } from "../src/shared/lib/types";

const NODE = {
  id: "test-node",
  name: "test-node",
  mode: "local",
  host: "127.0.0.1",
  enabled: 1,
};

function snapshotWith(hostname: string | undefined): NodeSnapshot {
  return {
    node_id: NODE.id,
    ts: Date.now() / 1000,
    collected_by: "reachability:local",
    sections: {
      system: {
        status: "ok",
        source: "psutil+proc",
        message: "",
        attempted: [],
        data: hostname ? { hostname } : {},
      },
    },
  } as unknown as NodeSnapshot;
}

async function mountWithSystemData(hostname: string | undefined) {
  pulse.reset();
  const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.includes("/api/nodes")) {
      return new Response(JSON.stringify({ nodes: [NODE] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }
    return new Response(JSON.stringify({}), { status: 200 });
  });

  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => root.render(<Dashboard />));
  await act(async () => {
    await Promise.resolve();
  });
  act(() => {
    pulse.applyHello({ tick_seconds: 1.5, history_seconds: 1800, window: 900, nodes: 1, backfill: {} } as never);
    pulse.applyTick({
      snapshots: { [NODE.id]: snapshotWith(hostname) },
      series: {},
      tick_seconds: 1.5,
      history_seconds: 1800,
    } as never);
  });
  await act(async () => {
    await Promise.resolve();
  });

  return {
    text: () => container.textContent ?? "",
    unmount: () => {
      act(() => root.unmount());
      container.remove();
      fetchSpy.mockRestore();
      pulse.reset();
    },
  };
}

describe("collector pipeline card names the measured machine", () => {
  it("shows the hostname the collector measured, not only the node label", async () => {
    const view = await mountWithSystemData("vibe-workspace");
    expect(view.text()).toMatch(/measured on\s*vibe-workspace/);
    view.unmount();
  });

  it("says unknown instead of inventing an identity when no hostname arrived", async () => {
    const view = await mountWithSystemData(undefined);
    expect(view.text()).toMatch(/measured on\s*unknown/);
    view.unmount();
  });

  it("keeps the per-section source and status vocabulary", async () => {
    const view = await mountWithSystemData("vibe-workspace");
    expect(view.text()).toMatch(/psutil\+proc/);
    view.unmount();
  });
});

/* The project rule, stated as a test: a container's numbers must never be
   presented as Blackwell *host* data.

   Two independent halves, because they fail differently:

   * the host card is labelled with the hostname that was measured, so a
     container reading cannot be read as the workstation's;
   * an agent-pushed node keeps the agent's own hostname, so the collector's
     container hostname never stands in for the remote host's.
*/
describe("container metrics are never presented as host data", () => {
  it("labels the host card with the measured hostname, not the node id", async () => {
    const view = await mountWithSystemData("vibe-workspace");
    // the node is *called* test-node; the numbers came from a container
    expect(view.text()).toMatch(/measured on\s*vibe-workspace/);
    expect(view.text()).not.toMatch(/measured on\s*test-node/);
    view.unmount();
  });

  it("names an agent-pushed node's own host, never the collector's", async () => {
    pulse.reset();
    const node = { ...NODE, id: "ai-dev", name: "ai-dev", mode: "agent_push" };
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes("/api/nodes")) {
        return new Response(JSON.stringify({ nodes: [node] }), {
          status: 200, headers: { "content-type": "application/json" },
        });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    });
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => root.render(<Dashboard />));
    await act(async () => { await Promise.resolve(); });
    act(() => {
      pulse.applyHello({ tick_seconds: 1.5, history_seconds: 1800, window: 900, nodes: 1, backfill: {} } as never);
      pulse.applyTick({
        snapshots: {
          [node.id]: {
            node_id: node.id,
            ts: Date.now() / 1000,
            collected_by: "host-agent",
            agent: { hostname: "ai-dev-host" },
            sections: {
              system: { status: "ok", source: "host-agent", message: "", attempted: [],
                        data: { hostname: "ai-dev-host", transport: "agent:ai-dev-host" } },
              // a container figure, kept in its own section — never merged upward
              incus: { status: "ok", source: "incus", message: "", attempted: [],
                       data: { summary: { containers: 3, running: 3 }, instances: [] } },
            },
          },
        },
        series: {}, tick_seconds: 1.5, history_seconds: 1800,
      } as never);
    });
    await act(async () => { await Promise.resolve(); });
    const text = container.textContent ?? "";
    expect(text).toMatch(/measured on\s*ai-dev-host/);
    expect(text).not.toMatch(/measured on\s*vibe-workspace/);
    expect(text).toMatch(/agent_push/);
    act(() => root.unmount());
    container.remove();
    fetchSpy.mockRestore();
    pulse.reset();
  });
});
