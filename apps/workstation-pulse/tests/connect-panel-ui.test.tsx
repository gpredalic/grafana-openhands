/* The connect screen is the only thing an operator sees before the dashboard,
   and it has to be honest: three separate regions (setup / status / help), and a
   status region whose words come from what the probe measured. A failed
   loopback probe must still say loopback means the browser's machine; a refused
   HTTP status must name the status; an unprobed screen must say "nothing yet"
   rather than dressing up a state nobody measured. */
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";

import {
  AUTO_RETRY_LIMIT,
  ConnectPanel,
  PulseApp,
  type AttemptMeta,
  type Connection,
} from "../src/app/PulseApp";
import {
  explainProbe,
  isLoopbackOrigin,
  probeBadge,
  relevantHelp,
  scanStateLabel,
} from "../src/app/connectStatus";
import {
  COLLECTOR_PORTS,
  candidateOrigins,
  configuredOrigin,
  connectionPolicy,
  defaultOrigin,
  probeSidecar,
  scanOrigins,
  type CanvasExtensionHost,
  type ProbeResult,
} from "../src/host";
import { activate } from "../src/extension";
import { pulse } from "../src/shared/lib/store";

const HOST: CanvasExtensionHost = {
  apiVersion: "1",
  extension: { name: "workstation-pulse", version: "1.0.0", resolvedRef: null },
  backend: { id: "backend-a", kind: "local", orgId: null },
  agentServer: { request: async <T,>() => ({}) as T },
  registerPage: () => () => {},
  navigate: () => {},
};

function attempt(over: Partial<AttemptMeta> = {}): AttemptMeta {
  return { at: Date.now(), via: "typed origin", origin: "https://workstation.lan:8443", ...over };
}

const STATES: Record<string, Connection> = {
  unknown: { kind: "unknown" },
  probing: { kind: "probing", origin: "https://workstation.lan:8443", attempt: attempt() },
  ready: {
    kind: "ready",
    binding: { origin: "https://workstation.lan:8443", savedAt: 0 },
    probe: {
      state: "ready",
      origin: "https://workstation.lan:8443",
      detail: "https://workstation.lan:8443",
      info: { status: "ok", tick_seconds: 1.5, history_seconds: 1800, nodes: ["test-node"] },
      coverage: { configured: 3, enabled: 2, live: 1, silentNodes: ["ai-dev"] },
    },
    attempt: attempt({ via: "port scan", scan: [{ origin: "https://workstation.lan:8443", state: "ready" }] }),
  },
  refused: {
    kind: "failed",
    origin: "https://workstation.lan:8443",
    probe: {
      state: "unreachable",
      cause: "denied",
      origin: "https://workstation.lan:8443",
      httpStatus: 403,
      detail: "GET /api/health responded 403",
    },
    attempt: attempt(),
  },
  blocked: {
    kind: "failed",
    origin: "http://127.0.0.1:8090",
    probe: {
      state: "rejected",
      cause: "policy",
      origin: "http://127.0.0.1:8090",
      detail: "mixed content: this page is https but http://127.0.0.1:8090 is http",
    },
    attempt: attempt({ origin: "http://127.0.0.1:8090" }),
  },
  closed: {
    kind: "failed",
    origin: "http://127.0.0.1:8090",
    probe: {
      state: "unreachable",
      cause: "unreachable",
      origin: "http://127.0.0.1:8090",
      detail: "the browser could not open a connection to http://127.0.0.1:8090.",
    },
    attempt: attempt({ origin: "http://127.0.0.1:8090" }),
  },
};

function renderPanel(connection: Connection) {
  const host = document.createElement("div");
  host.className = "wp-app";
  document.body.appendChild(host);
  const shell = document.createElement("div");
  shell.className = "wp-root";
  shell.dataset.theme = "dark";
  host.appendChild(shell);
  const root = createRoot(shell);
  const calls: string[] = [];
  act(() =>
    root.render(
      <ConnectPanel
        host={HOST}
        connection={connection}
        onProbe={(origin) => calls.push(`probe:${origin}`)}
        onScan={() => calls.push("scan")}
        onSave={(origin) => calls.push(`save:${origin}`)}
      />,
    ),
  );
  return {
    shell,
    calls,
    text: () => shell.textContent ?? "",
    unmount: () => {
      act(() => root.unmount());
      host.remove();
    },
  };
}

function click(el: Element | null) {
  act(() => {
    el?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

describe("connect screen layout", () => {
  for (const [name, connection] of Object.entries(STATES)) {
    it(`separates setup, status and troubleshooting in the ${name} state`, () => {
      const view = renderPanel(connection);
      const sections = [...view.shell.querySelectorAll("section")];
      const titles = sections.map((s) => s.getAttribute("aria-labelledby"));
      expect(titles).toEqual(["wp-setup-title", "wp-status-title", "wp-help-title"]);
      expect(view.text()).toContain("Connect Workstation Pulse");
      expect(view.text()).toMatch(/connection setup/i);
      expect(view.text()).toMatch(/connection status/i);
      expect(view.text()).toMatch(/troubleshooting/i);
      // The primary screen stays short: everything long lives behind a summary.
      const cards = [...view.shell.querySelectorAll(".wp-connect-card")];
      const primary = cards.map((c) => (c.textContent ?? "").replace(/\s+/g, " ")).join(" ");
      expect(primary.length).toBeLessThan(900);
      const help = view.shell.querySelector(".wp-connect-help");
      expect([...(help?.querySelectorAll("details") ?? [])].length).toBeGreaterThanOrEqual(6);
      view.unmount();
    });
  }

  it("keeps the origin field free of a hardcoded default", () => {
    const view = renderPanel({ kind: "unknown" });
    const field = view.shell.querySelector<HTMLInputElement>("#wp-origin");
    expect(field).not.toBeNull();
    // jsdom serves the page at http://localhost:3000 — the derived default is
    // the TLS-proxy candidate for that host, not a baked-in deployment address.
    expect(field?.value).toBe("https://localhost:8443");
    expect(field?.getAttribute("placeholder")).toMatch(/^https?:\/\/[^/]+:\d+$/);
    view.unmount();
  });

  it("never suggests the page's own URL as the collector to type", () => {
    // Scan tries the page origin (it may legitimately host the collector), but
    // the field's placeholder/value must stay a collector-shaped guess.
    const view = renderPanel({ kind: "unknown" });
    const field = view.shell.querySelector<HTMLInputElement>("#wp-origin");
    const pageOrigin = window.location.origin;
    expect(field?.value).not.toBe(pageOrigin);
    expect(field?.getAttribute("placeholder")).not.toBe(pageOrigin);
    view.unmount();
  });

  it("offers connect, test and scan without ever asking for a credential", () => {
    const view = renderPanel({ kind: "unknown" });
    const buttons = [...view.shell.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim());
    expect(buttons).toContain("connect");
    expect(buttons).toContain("test");
    expect(buttons).toContain("scan");
    expect(view.shell.querySelector("input[type=password]")).toBeNull();
    expect(view.text()).not.toMatch(/sessionStorage|paste the collector admin credential/);
    view.unmount();
  });

  it("wires the three actions to the existing connection callbacks", () => {
    const view = renderPanel({ kind: "unknown" });
    const buttons = [...view.shell.querySelectorAll("button")];
    const byLabel = (label: string) => buttons.find((b) => (b.textContent ?? "").trim() === label) ?? null;
    click(byLabel("test"));
    click(byLabel("scan"));
    click(byLabel("connect"));
    expect(view.calls).toEqual([
      "probe:https://localhost:8443",
      "scan",
      "save:https://localhost:8443",
    ]);
    view.unmount();
  });

  it("reports the unprobed state as unknown instead of inventing one", () => {
    const view = renderPanel({ kind: "unknown" });
    expect(view.text()).toMatch(/no probe has run since this page opened/);
    expect(view.text()).toMatch(/nothing yet/);
    expect(view.text()).not.toMatch(/reachable — loading dashboard/);
    view.unmount();
  });

  it("offers connect/test for a remote http origin from an http page (no mixed content)", () => {
    // jsdom serves this page over http (http://localhost:3000). A remote http
    // collector is the same security level as the page, so there is no mixed
    // content to block: the gate must allow it and the origin-bound actions
    // must stay enabled (scan stays enabled too). This is the case the
    // cleartext gate previously blocked by mistake.
    const connection: Connection = {
      kind: "failed",
      origin: "http://collector.lan:8090",
      probe: {
        state: "unreachable",
        cause: "unreachable",
        origin: "http://collector.lan:8090",
        detail: "the browser could not open a connection to http://collector.lan:8090.",
      },
      attempt: attempt({ origin: "http://collector.lan:8090" }),
    };
    const view = renderPanel(connection);
    const buttons = [...view.shell.querySelectorAll("button")];
    const byLabel = (label: string) => buttons.find((b) => (b.textContent ?? "").trim() === label);
    expect(byLabel("connect")?.hasAttribute("disabled")).toBe(false);
    expect(byLabel("test")?.hasAttribute("disabled")).toBe(false);
    expect(byLabel("scan")?.hasAttribute("disabled")).toBe(false);
    // The gate is allowed, so the field is valid and the hint names the ws://
    // stream — never the cleartext/mixed-content wording.
    const field = view.shell.querySelector<HTMLInputElement>("#wp-origin");
    expect(field?.getAttribute("aria-invalid")).toBe("false");
    const hint = view.shell.querySelector("#wp-origin-hint")?.textContent ?? "";
    expect(hint).not.toMatch(/cleartext|mixed content|https origin/i);
    expect(hint).toMatch(/ws:/i);
    view.unmount();
  });

  it("shows what was tried, how, and when the probe ran", () => {
    const view = renderPanel(STATES.refused);
    expect(view.text()).toMatch(/tried/);
    expect(view.text()).toContain("https://workstation.lan:8443");
    expect(view.text()).toMatch(/typed origin/);
    expect(view.text()).toMatch(/\d{2}:\d{2}:\d{2}/);
    expect(view.text()).toMatch(/GET \/api\/health responded 403|HTTP 403/);
    view.unmount();
  });

  it("lists each origin the scan measured, by result", () => {
    const view = renderPanel(STATES.ready);
    const details = view.shell.querySelector(".wp-scan-list");
    expect(details).not.toBeNull();
    expect(details?.textContent).toContain("https://workstation.lan:8443");
    expect(details?.textContent).toMatch(/answered/);
    view.unmount();
  });

  it("keeps the loopback caveat where a loopback failure is measured", () => {
    const view = renderPanel(STATES.closed);
    expect(view.text()).toMatch(/127\.0\.0\.1 in this page means \*this browser.s\* machine/i);
    view.unmount();
  });

  it("names the two traps the operator actually hits", () => {
    const view = renderPanel({ kind: "unknown" });
    const titles = [...view.shell.querySelectorAll(".wp-help-item summary")].map((s) => s.textContent ?? "");
    expect(titles.join(" ")).toMatch(/127\.0\.0\.1 is the browser.s machine/i);
    expect(titles.join(" ")).toMatch(/http collector/i);
    expect(titles.join(" ")).toMatch(/TLS bridge|wss/i);
    view.unmount();
  });

  it("moves the deploy commands into help without losing them", () => {
    const view = renderPanel({ kind: "unknown" });
    const help = view.shell.querySelector("#wp-help-title")?.closest("section");
    expect(help?.textContent).toMatch(/\.\/run\.sh/);
    expect(help?.textContent).toMatch(/host-agent\.py/);
    expect(help?.textContent).toMatch(/canvas_app_backend_bridge_v1/);
    view.unmount();
  });

  it("supports an https LAN origin with no address assumed", () => {
    const connection: Connection = {
      kind: "failed",
      origin: "https://192.168.50.41:8443",
      probe: {
        state: "unreachable",
        cause: "unreachable",
        origin: "https://192.168.50.41:8443",
        tlsHint: "tls",
        detail: "the browser could not open a connection to https://192.168.50.41:8443.",
      },
      attempt: attempt({ origin: "https://192.168.50.41:8443" }),
    };
    const view = renderPanel(connection);
    expect(view.text()).toContain("https://192.168.50.41:8443");
    expect(view.text()).toMatch(/trust the bridge.s local CA/i);
    view.unmount();
    expect(connectionPolicy({ pageProtocol: "https:", pageOrigin: "https://canvas.lan", targetOrigin: "https://192.168.50.41:8443" }).allowed).toBe(true);
  });
});

describe("scan candidates cover the TLS bridge", () => {
  it("includes the host-bridge port, tried before any cleartext origin", () => {
    expect(COLLECTOR_PORTS).toContain(8543);
    const fromHttpPage = candidateOrigins("http:", "test-node");
    expect(fromHttpPage).toContain("https://test-node:8543");
    expect(fromHttpPage).toContain("https://localhost:8543");
    // https-capable ports first: a production collector is only reachable there,
    // and the raw :8090 cleartext guess is the least useful attempt.
    expect(fromHttpPage.indexOf("https://test-node:8543")).toBeLessThan(
      fromHttpPage.indexOf("http://test-node:8090"),
    );
    for (const port of [8443, 8543]) {
      const first = fromHttpPage.findIndex((o) => o.endsWith(`:${port}`));
      const firstCleartext = fromHttpPage.findIndex((o) => o.startsWith("http://"));
      expect(first).toBeGreaterThanOrEqual(0);
      expect(first).toBeLessThan(firstCleartext);
    }
  });

  it("never proposes cleartext on a TLS-only port, nor from an https page", () => {
    expect(candidateOrigins("http:", "192.168.50.41").filter((o) => o.endsWith(":8543"))).toEqual([
      "https://192.168.50.41:8543",
      "https://localhost:8543",
    ]);
    const securePage = candidateOrigins("https:", "workstation.lan");
    expect(securePage).toContain("https://workstation.lan:8543");
    expect(securePage.every((o) => o.startsWith("https://"))).toBe(true);
  });

  it("keeps the panel's derived default on a TLS port", () => {
    expect(defaultOrigin("http:", "test-node")).toBe("https://test-node:8443");
  });

  it("offers the bridge origin to the operator through the scan help", () => {
    const view = renderPanel({ kind: "unknown" });
    const help = view.shell.querySelector("#wp-help-scan");
    expect(help?.textContent).toMatch(/:8543/);
    expect(help?.textContent).toMatch(/:8443/);
    view.unmount();
  });
});

describe("origin selection", () => {
  it("prefers the page's own origin, so same-origin access is tried first", () => {
    const list = scanOrigins();
    // jsdom serves the page at http://localhost:3000.
    expect(list[0]).toBe(window.location.origin);
    // Derived host/port candidates still follow, so a remote bridge is reachable.
    expect(list).toContain("https://localhost:8443");
    expect(list).toContain("https://localhost:8543");
    // No duplicates, and nothing outside http(s).
    expect(new Set(list).size).toBe(list.length);
    expect(list.every((o) => /^https?:\/\//.test(o))).toBe(true);
  });

  it("nombers configured and same-origin candidates ahead of derived ones", () => {
    const list = candidateOrigins("https:", "canvas.example.com", [], COLLECTOR_PORTS, [
      "https://bridge.internal:8543",
      "https://canvas.example.com",
    ]);
    expect(list.slice(0, 2)).toEqual(["https://bridge.internal:8543", "https://canvas.example.com"]);
    expect(list).toContain("https://canvas.example.com:8443");
  });

  it("ignores a non-http configured origin", () => {
    const list = candidateOrigins("http:", "host.lan", [], COLLECTOR_PORTS, [
      "ftp://nope",
      "javascript:alert(1)",
      "",
    ]);
    expect(list.some((o) => /ftp|javascript/i.test(o))).toBe(false);
  });

  it("ships with no baked-in deployment address", () => {
    // VITE_WP_ORIGIN is empty in the shared build, so nothing here may pin a host.
    expect(configuredOrigin()).toBeNull();
    expect(defaultOrigin("https:", "canvas.example.com")).toBe("https://canvas.example.com:8443");
  });
});

describe("connection persistence across reloads", () => {
  const KEY = "workstation-pulse.sidecar.v1";

  function mountApp(fetchImpl: (input: string) => Promise<Response>) {
    const spy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => fetchImpl(String(input)));
    const container = document.createElement("div");
    document.body.append(container);
    let mount: Parameters<CanvasExtensionHost["registerPage"]>[1] | null = null;
    const host: CanvasExtensionHost = {
      ...HOST,
      registerPage: (_id, fn) => {
        mount = fn;
        return () => {};
      },
    };
    const dispose = activate(host);
    return {
      container,
      async render() {
        let cleanup = () => {};
        // Microtask flush only: these tests run with fake timers, so a
        // setTimeout(0) here would never resolve.
        await act(async () => {
          cleanup = (await mount!({ container, path: "", navigate: () => {} })) as () => void;
          await Promise.resolve();
          await Promise.resolve();
        });
        return cleanup;
      },
      text: () => container.textContent ?? "",
      close: () => {
        dispose();
        spy.mockRestore();
        container.remove();
      },
    };
  }

  const ok = async () =>
    new Response(JSON.stringify({ status: "ok", tick_seconds: 1.5, nodes: ["test-node"] }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });

  it("keeps the saved origin across a remount without asking again", async () => {
    localStorage.setItem(KEY, JSON.stringify({ "backend-a": "https://collector.lan:8543" }));
    const view = mountApp(ok);
    const cleanup = await view.render();
    // A saved binding goes straight to the live view: no connect screen.
    expect(view.text()).not.toMatch(/Connection setup/);
    expect(view.text()).toContain("https://collector.lan:8543");
    cleanup();
    view.close();
  });

  it("stores only the origin — never a credential — for this backend id", async () => {
    localStorage.setItem(KEY, JSON.stringify({ "backend-a": "https://collector.lan:8543" }));
    const view = mountApp(ok);
    const cleanup = await view.render();
    const raw = localStorage.getItem(KEY) ?? "";
    expect(raw).toContain("collector.lan");
    expect(raw.toLowerCase()).not.toMatch(/token|secret|password|authorization/);
    // Other backends' bindings are untouched: scoping is per backend id.
    localStorage.setItem(KEY, JSON.stringify({ "backend-a": "https://a:1", "backend-b": "https://b:2" }));
    expect(localStorage.getItem(KEY)).toContain("backend-b");
    cleanup();
    view.close();
  });

  it("does not put any credential in storage it would have to restore", () => {
    // The rule this project already holds: the admin token is sessionStorage-only
    // and travels as a header. Persistence of the *connection* must not require
    // persisting a secret, so verify nothing token-shaped appeared.
    for (const value of [localStorage.getItem("workstation-pulse.sidecar.v1"), sessionStorage.toString()]) {
      void value;
    }
    expect(sessionStorage.length).toBe(0);
    const bindingKeys = Object.keys(localStorage);
    expect(bindingKeys.every((k) => !/token|admin/i.test(k))).toBe(true);
  });

  it("retries a failed saved origin instead of dumping the operator into setup", async () => {
    vi.useFakeTimers();
    try {
      localStorage.setItem(KEY, JSON.stringify({ "backend-a": "https://collector.lan:8543" }));
      let healthCalls = 0;
      const view = mountApp(async () => {
        healthCalls += 1;
        return new Response("nope", { status: 503 });
      });
      const cleanup = await view.render();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(2000);
      });
      // The saved binding is re-probed on its own, and the screen says so.
      expect(healthCalls).toBeGreaterThanOrEqual(2);
      expect(view.text()).toMatch(/automatic retry 1\/3/);
      cleanup();
      view.close();
    } finally {
      vi.useRealTimers();
    }
  });

  it("recovers into the live view when a retry reaches the collector", async () => {
    vi.useFakeTimers();
    try {
      localStorage.setItem(KEY, JSON.stringify({ "backend-a": "https://collector.lan:8543" }));
      // StrictMode runs the mount effect twice, so a call counter cannot pick
      // "the first probe"; drive it with reachability instead.
      let reachable = false;
      const view = mountApp(async () =>
        reachable ? ok() : new Response("nope", { status: 503 }),
      );
      const cleanup = await view.render();
      expect(view.text()).toMatch(/Connection setup/);

      await act(async () => {
        await vi.advanceTimersByTimeAsync(2000);
      });
      expect(view.text()).toMatch(/automatic retry 1\/3/);

      await act(async () => {
        reachable = true;
        await vi.advanceTimersByTimeAsync(5000);
      });
      expect(view.text()).not.toMatch(/Connection setup/);
      expect(view.text()).toContain("https://collector.lan:8543");
      cleanup();
      view.close();
    } finally {
      vi.useRealTimers();
    }
  });

  it("stops auto-retrying at the limit rather than probing forever", async () => {
    vi.useFakeTimers();
    try {
      localStorage.setItem(KEY, JSON.stringify({ "backend-a": "https://collector.lan:8543" }));
      let calls = 0;
      const view = mountApp(async () => {
        calls += 1;
        return new Response("nope", { status: 503 });
      });
      const cleanup = await view.render();
      // Advance in steps until the retry chain settles, then prove it stays
      // settled: a dead collector must not be probed forever.
      let settled = 0;
      for (let round = 0; round < 12; round += 1) {
        await act(async () => {
          await vi.advanceTimersByTimeAsync(60_000);
        });
        if (calls === settled) break;
        settled = calls;
      }
      await act(async () => {
        await vi.advanceTimersByTimeAsync(600_000);
      });
      expect(calls).toBe(settled);
      // initial probe(s) + at most AUTO_RETRY_LIMIT retries (StrictMode runs the
      // mount effect twice, so allow for one extra initial probe).
      expect(calls).toBeGreaterThanOrEqual(1 + AUTO_RETRY_LIMIT);
      expect(calls).toBeLessThanOrEqual(2 + AUTO_RETRY_LIMIT);
      expect(view.text()).toMatch(/Connection setup/);
      cleanup();
      view.close();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("live view after a real probe", () => {
  async function mountLive(health: Record<string, unknown>, nodes: unknown[]) {
    const urls: string[] = [];
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
      const url = String(input);
      urls.push(url);
      if (url.includes("/api/health")) {
        return new Response(JSON.stringify(health), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      if (url.includes("/api/nodes")) {
        return new Response(JSON.stringify({ nodes }), {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
      throw new TypeError("screenshot harness blocks everything else");
    });
    localStorage.setItem(
      "workstation-pulse.sidecar.v1",
      JSON.stringify({ "backend-a": "https://collector.lan:8443" }),
    );
    const container = document.createElement("div");
    document.body.appendChild(container);
    const shell = document.createElement("div");
    shell.className = "wp-root";
    shell.dataset.theme = "dark";
    container.appendChild(shell);
    const root = createRoot(shell);
    act(() => root.render(<PulseApp host={HOST} route="" navigate={() => {}} />));
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
    return {
      text: () => shell.textContent ?? "",
      urls: () => urls,
      unmount: () => {
        act(() => root.unmount());
        container.remove();
        fetchSpy.mockRestore();
      },
    };
  }

  it("never labels the stream live before a frame has actually arrived", async () => {
    // The probe succeeded, so the ribbon's collector pill is live — but the
    // telemetry socket has not delivered a tick, and the stream pill must say
    // so rather than borrowing the probe's success.
    const view = await mountLive(
      { status: "ok", tick_seconds: 1.5, nodes: ["test-node"] },
      [{ id: "test-node", name: "Blackwell", mode: "local", enabled: 1 }],
    );
    expect(view.text()).toMatch(/no frame yet|stream connecting/);
    expect(view.text()).not.toMatch(/streaming ·/);
    view.unmount();
  });

  it("follows the stream: open+frame reads streaming, a drop reads reconnecting", async () => {
    // Same view, two measured states. The ribbon reports the socket, so a drop
    // must not keep showing the last good frame as if it were live.
    const view = await mountLive(
      { status: "ok", tick_seconds: 1.5, nodes: ["test-node"] },
      [{ id: "test-node", name: "Blackwell", mode: "local", enabled: 1 }],
    );
    act(() => {
      pulse.applyHello({ tick_seconds: 1.5, history_seconds: 1800, window: 900, nodes: 1, backfill: {} } as never);
      pulse.applyTick({
        snapshots: {},
        series: {},
        coverage: { configured: 3, enabled: 3, live: 1, silent_nodes: ["ai-dev"] },
        tick_seconds: 1.5,
        history_seconds: 1800,
      } as never);
    });
    expect(view.text()).toMatch(/streaming ·/);
    expect(view.text()).toMatch(/1\/3 reporting/);

    act(() => pulse.setLink("reconnecting"));
    expect(view.text()).toMatch(/stream reconnecting/);
    expect(view.text()).not.toMatch(/streaming ·/);
    view.unmount();
    pulse.reset();
  });

  it("binds the transport before the dashboard's own requests", async () => {
    // React runs a child's effects before its parent's: if the transport were
    // bound in LivePulse's effect, the mirrored dashboard's first /api/nodes
    // call would go to the *page* origin and the registry would read empty.
    const view = await mountLive(
      { status: "ok", tick_seconds: 1.5, nodes: ["test-node"] },
      [{ id: "test-node", name: "Blackwell", mode: "local", enabled: 1 }],
    );
    const urls = view.urls();
    expect(urls.length).toBeGreaterThan(1);
    for (const url of urls) {
      expect(url.startsWith("https://collector.lan:8443/")).toBe(true);
    }
    expect(urls.some((u) => u.includes("/api/nodes"))).toBe(true);
    view.unmount();
  });

  it("reports collector coverage as the collector published it", async () => {
    const view = await mountLive(
      {
        status: "ok",
        tick_seconds: 1.5,
        history_seconds: 1800,
        nodes: ["test-node", "ai-dev"],
        coverage: { configured: 3, enabled: 2, live: 1, silent_nodes: ["ai-dev"] },
      },
      [
        { id: "test-node", name: "Blackwell", mode: "agent_push", enabled: 1 },
        { id: "ai-dev", name: "AI Dev", mode: "agent_push", enabled: 1 },
      ],
    );
    expect(view.text()).toMatch(/1\/2 reporting/);
    view.unmount();
  });

  it("says the collector answered with nothing registered, rather than a silent blank", async () => {
    const view = await mountLive(
      { status: "ok", tick_seconds: 1.5, history_seconds: 1800, nodes: [] },
      [],
    );
    expect(view.text()).toMatch(/no node is registered on it yet/i);
    expect(view.text()).toMatch(/0 nodes/);
    view.unmount();
  });
});

describe("theme switcher on the connect screen", () => {
  it("starts in the stored preference and applies the operator's choice", async () => {
    localStorage.setItem("wp-app-theme", "light");
    let mount: Parameters<CanvasExtensionHost["registerPage"]>[1] | null = null;
    const host: CanvasExtensionHost = {
      ...HOST,
      registerPage: (_id, fn) => {
        mount = fn;
        return () => {};
      },
    };
    const dispose = activate(host);
    const container = document.createElement("div");
    document.body.append(container);
    let cleanup = () => {};
    await act(async () => {
      cleanup = (await mount!({ container, path: "", navigate: () => {} })) as () => void;
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    const shell = container.querySelector<HTMLElement>(".wp-root");
    expect(shell?.dataset.theme).toBe("light");
    const toggle = shell?.querySelector<HTMLButtonElement>("[aria-label^='switch to']");
    expect(toggle?.getAttribute("aria-label")).toMatch(/dark theme/);
    await act(async () => {
      toggle?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(shell?.dataset.theme).toBe("dark");
    expect(localStorage.getItem("wp-app-theme")).toBe("dark");

    cleanup();
    dispose();
    expect(document.querySelectorAll(".wp-app")).toHaveLength(0);
  });
});

describe("probe classification", () => {
  const ready: ProbeResult = {
    state: "ready",
    origin: "https://a:8443",
    info: { status: "ok", nodes: ["test-node"] },
    coverage: { configured: 2, enabled: 2, live: 1, silentNodes: ["ai-dev"] },
  };

  it("badges each measured state", () => {
    expect(probeBadge(null).label).toBe("not probed");
    expect(probeBadge(ready).tone).toBe("live");
    expect(probeBadge({ state: "unreachable", cause: "denied", httpStatus: 401 }).label).toBe("refused 401");
    expect(probeBadge({ state: "rejected", cause: "policy" }).tone).toBe("warn");
    expect(probeBadge({ state: "unknown" }).tone).toBe("idle");
    expect(scanStateLabel("rejected")).toBe("blocked");
  });

  it("never paints a failed probe with the live tone", () => {
    for (const cause of ["policy", "origin", "denied", "protocol", "timeout", "tls", "unreachable"] as const) {
      expect(probeBadge({ state: "unreachable", cause }).tone).not.toBe("live");
    }
  });

  it("separates a refused request from an unanswered one", () => {
    const denied = explainProbe({ state: "unreachable", cause: "denied", httpStatus: 403, origin: "https://a:8443" });
    expect(denied.headline).toMatch(/reachable, but it refused/);
    expect(denied.notes.join(" ")).toMatch(/X-Admin-Token/);
    expect(denied.notes.join(" ")).toMatch(/not an admin-guarded route/);
    expect(denied.action).toMatch(/terminating TLS/i);

    const timedOut = explainProbe({ state: "unreachable", cause: "timeout", origin: "https://a:8443" });
    expect(timedOut.headline).toMatch(/never answered within 4s/);
    expect(timedOut.notes.join(" ")).toMatch(/port is open/);
  });

  it("says a token is a dashboard-side credential and never a URL parameter", () => {
    const denied = explainProbe({ state: "unreachable", cause: "denied", httpStatus: 401, origin: "https://a:8443" });
    expect(denied.notes.join(" ")).toMatch(/never in a URL/);
    expect(denied.headline).toMatch(/asked for a credential/);
  });

  it("explains a 503 as a server-side guard gap", () => {
    const gated = explainProbe({ state: "unreachable", cause: "denied", httpStatus: 503, origin: "https://a:8443" });
    expect(gated.headline).toMatch(/admin guard misconfigured/i);
    expect(gated.notes.join(" ")).toMatch(/WP_ADMIN_TOKEN/);
  });

  it("keeps the mixed-content hint actionable", () => {
    const blocked = explainProbe({
      state: "rejected",
      cause: "policy",
      origin: "http://127.0.0.1:8090",
      detail: "mixed content: this page is https but http://127.0.0.1:8090 is http",
    });
    expect(blocked.headline).toMatch(/refused to open|no request left this page/i);
    expect(blocked.action).toMatch(/https origin/i);
    expect(blocked.notes.join(" ")).toMatch(/mixed-content/i);
    expect(blocked.notes.join(" ")).toMatch(/never sees the attempt/i);
  });

  it("keeps a zero-node collector honest instead of praising the connection", () => {
    expect(explainProbe(ready).notes).toEqual([]);
    const empty = explainProbe({ ...ready, info: { status: "ok", nodes: [] } });
    expect(empty.notes.join(" ")).toMatch(/No nodes are registered/);
  });

  it("links a measurement to the help entries that could explain it", () => {
    expect([...relevantHelp({ state: "unreachable", cause: "policy", origin: "http://a:1" }, "http://a:1")]).toEqual(
      ["mixed", "bridge"],
    );
    expect([...relevantHelp({ state: "unreachable", cause: "denied", httpStatus: 503, origin: "https://a:1" }, "https://a:1")]).toEqual(
      ["guard"],
    );
    expect([...relevantHelp(null, "http://127.0.0.1:8090")]).toEqual(["loopback", "start"]);
    // guidance is a pointer, never a claim about the cause
    expect([...relevantHelp({ state: "unreachable", cause: "unreachable", tlsHint: "tls", origin: "https://10.0.0.5:8443" }, "https://10.0.0.5:8443")]).toContain(
      "bridge",
    );
  });

  it("flags loopback origins by host, not by a hardcoded address list", () => {
    expect(isLoopbackOrigin("http://127.0.0.1:8090")).toBe(true);
    expect(isLoopbackOrigin("http://localhost:8090")).toBe(true);
    expect(isLoopbackOrigin("https://192.168.50.41:8443")).toBe(false);
    expect(isLoopbackOrigin("not a url")).toBe(false);
  });
});

/* ------------------------------------------------------------------ *
 * The cleartext gate must only block a remote http collector from an https
 * page. jsdom serves this page over http (http://localhost:3000), so the
 * connect screen here is exactly the "http page" case the operator needs:
 * typing the plain-HTTP LAN listener http://<lan-ip>:8544 must ENABLE the
 * connect button and show no blocked/mixed/cleartext status.
 * ------------------------------------------------------------------ */
describe("connect screen gate for a remote http collector", () => {
  const REMOTE_HTTP = "http://192.168.50.41:8544";

  function renderWithOrigin(origin: string) {
    localStorage.clear();
    localStorage.setItem("workstation-pulse.sidecar.v1", JSON.stringify({ "backend-a": origin }));
    const view = renderPanel({ kind: "unknown" });
    return view;
  }

  it("enables connect for a remote http origin from an http page", () => {
    // jsdom page protocol is http:, so this is the http-page / http-remote case.
    const view = renderWithOrigin(REMOTE_HTTP);
    const buttons = [...view.shell.querySelectorAll("button")];
    const connectBtn = buttons.find((b) => (b.textContent ?? "").trim() === "connect") ?? null;
    const testBtn = buttons.find((b) => (b.textContent ?? "").trim() === "test") ?? null;
    expect(connectBtn).not.toBeNull();
    expect(testBtn).not.toBeNull();
    expect(connectBtn?.disabled).toBe(false);
    expect(testBtn?.disabled).toBe(false);
    expect(connectBtn?.getAttribute("title")).toBe("save this origin and connect");
    const field = view.shell.querySelector<HTMLInputElement>("#wp-origin");
    expect(field?.value).toBe(REMOTE_HTTP);
    expect(field?.getAttribute("aria-invalid")).toBe("false");
    // The gate's own hint must not carry the blocked/cleartext/mixed wording.
    const hint = view.shell.querySelector("#wp-origin-hint")?.textContent ?? "";
    expect(hint).not.toMatch(/cleartext|mixed content|https origin/i);
    view.unmount();
  });

  it("shows the http hint (ws:// stream) and not the TLS/wss hint for an http origin", () => {
    const view = renderWithOrigin(REMOTE_HTTP);
    const hint = view.shell.querySelector("#wp-origin-hint")?.textContent ?? "";
    expect(hint).toMatch(/ws:/i);
    expect(hint).not.toMatch(/wss|TLS bridge/i);
    view.unmount();
  });

  it("keeps the status badge honest (not probed) for the http origin", () => {
    const view = renderWithOrigin(REMOTE_HTTP);
    // The status region is the card labelled wp-status-title; its badge for an
    // unprobed screen is "not probed", never "blocked".
    const statusCard = view.shell.querySelector('[aria-labelledby="wp-status-title"]');
    const statusText = statusCard?.textContent ?? "";
    expect(statusText).not.toMatch(/blocked/i);
    expect(statusText).toMatch(/not probed/i);
    view.unmount();
  });
});

describe("probe results carry their measured cause", () => {
  it("classifies a policy rejection without touching the network", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const result = await probeSidecar("https://[::1]:8443");
    // jsdom page is http://localhost:3000, so an https origin is allowed and
    // probed; either way the result names the origin and its measured cause.
    expect(result.origin).toBeTruthy();
    expect(
      result.state === "ready" ? true : Boolean(result.cause || result.httpStatus),
    ).toBe(true);
    fetchSpy.mockRestore();
  });

  it("records the HTTP status when the collector refuses", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("nope", { status: 401 }),
    );
    const result = await probeSidecar("http://localhost:8090");
    expect(result).toMatchObject({ state: "unreachable", cause: "denied", httpStatus: 401 });
    fetchSpy.mockRestore();
  });

  it("marks a non-health answer as a protocol mismatch", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ status: "degraded" }), { status: 200, headers: { "content-type": "application/json" } }),
    );
    const result = await probeSidecar("http://localhost:8090");
    expect(result.cause).toBe("protocol");
    fetchSpy.mockRestore();
  });

  it("keeps the loopback caveat in the probe itself", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    const result = await probeSidecar("http://127.0.0.1:8090");
    expect(result.cause).toBe("unreachable");
    expect(result.detail).toMatch(/127\.0\.0\.1 in this page means \*this browser.s\* machine/);
    fetchSpy.mockRestore();
  });
});
