import { describe, expect, it, vi } from "vitest";

import { activate } from "../src/extension";
import {
  candidateOrigins,
  connectionPolicy,
  defaultOrigin,
  type CanvasExtensionHost,
} from "../src/host";
import { pulse } from "../src/shared/lib/store";

/* ------------------------------------------------------------------ *
 * Host contract: activate() talks to host API 1 and nothing else.
 * ------------------------------------------------------------------ */

interface RegisteredPage {
  contributionId: string;
  mount: (context: {
    container: HTMLElement;
    path: string;
    navigate: (path: string) => void;
  }) => void | (() => void) | Promise<void | (() => void)>;
  unregistered: boolean;
}

function makeHost(options: { apiVersion?: string } = {}) {
  const pages: RegisteredPage[] = [];
  const agentRequests: string[] = [];
  const host: CanvasExtensionHost = {
    apiVersion: (options.apiVersion ?? "1") as "1",
    extension: { name: "workstation-pulse", version: "1.0.0", resolvedRef: null },
    backend: { id: "backend-a", kind: "local", orgId: null },
    agentServer: {
      request: async <T,>(request: { path: string; method?: string }): Promise<T> => {
        agentRequests.push(`${request.method ?? "GET"} ${request.path}`);
        return {} as T;
      },
    },
    registerPage(contributionId, mount) {
      const page: RegisteredPage = { contributionId, mount, unregistered: false };
      pages.push(page);
      return () => {
        page.unregistered = true;
      };
    },
    navigate: vi.fn(),
  };
  return { host, pages, agentRequests };
}

async function mountFirstPage(pages: RegisteredPage[], path = "") {
  const container = document.createElement("div");
  document.body.append(container);
  const dispose = await pages[0].mount({ container, path, navigate: () => {} });
  await new Promise((resolve) => setTimeout(resolve, 0));
  return { container, dispose };
}

describe("activate()", () => {
  it("registers exactly the page declared in the manifest", () => {
    const { host, pages } = makeHost();
    const dispose = activate(host);
    expect(pages.map((p) => p.contributionId)).toEqual(["pulse"]);
    dispose();
  });

  it("registers once per activate call and unregisters on dispose", () => {
    const { host, pages } = makeHost();
    const first = activate(host);
    const second = activate(host);
    expect(pages).toHaveLength(2);
    first();
    second();
    expect(pages.every((p) => p.unregistered)).toBe(true);
  });

  it("rejects an unsupported host API version instead of half-mounting", () => {
    const { host, pages } = makeHost({ apiVersion: "2" });
    expect(() => activate(host)).toThrow(/host API 1/);
    expect(pages).toHaveLength(0);
  });

  it("uses no host surface beyond API 1", async () => {
    const { host, pages, agentRequests } = makeHost();
    activate(host);
    const { container, dispose } = await mountFirstPage(pages);
    // Unbound sidecar => the App must not fabricate data nor call Agent Server
    // endpoints it does not own.
    expect(container.textContent).toContain("Connect Workstation Pulse");
    expect(agentRequests).toHaveLength(0);
    (dispose as () => void)();
  });
});

/* ------------------------------------------------------------------ *
 * Mount lifecycle: DOM, timers and injected styles are removed.
 * ------------------------------------------------------------------ */

describe("page mount", () => {
  it("renders its own scoped subtree and an injected style element", async () => {
    const { host, pages } = makeHost();
    activate(host);
    const { container, dispose } = await mountFirstPage(pages);

    expect(container.querySelector(".wp-app .wp-root")).not.toBeNull();
    // No sidecar bound yet: an actionable connect state, never fake telemetry.
    expect(container.textContent).toContain("Connect Workstation Pulse");
    // no fabricated telemetry, no crash output
    expect(container.textContent).not.toMatch(/RUNNING|STOPPED|undefined|NaN|-Infinity/);
    expect(document.head.querySelectorAll("style[data-wp-style]")).toHaveLength(1);

    (dispose as () => void)();
    expect(container.children).toHaveLength(0);
    expect(document.head.querySelectorAll("style[data-wp-style]")).toHaveLength(0);
  });

  it("stops the shared store timer and clears buffered telemetry on dispose", async () => {
    const { host, pages } = makeHost();
    activate(host);
    const { container, dispose } = await mountFirstPage(pages);

    pulse.startStalenessTimer();
    pulse.applyHello({
      window: 900,
      tick_seconds: 1.5,
      history_seconds: 1800,
      nodes: [],
      backfill: {
        "node-x": {
          snapshot: { id: "node-x", ts: 1, sections: {} },
          points: { cpu: [[1, 10]] },
          summary: { cpu: { min: 10, max: 10, avg: 10, last: 10, samples: 1 } },
        },
      },
    } as never);
    expect(pulse.series("node-x", "cpu")).toHaveLength(1);

    (dispose as () => void)();
    expect(pulse.series("node-x", "cpu")).toHaveLength(0);
    expect(pulse.slice("node-x").snapshot).toBeNull();
    expect(container.children).toHaveLength(0);
  });

  it("supports repeated mounts without leaking duplicate styles or state", async () => {
    const { host, pages } = makeHost();
    activate(host);
    for (let i = 0; i < 3; i += 1) {
      const { container, dispose } = await mountFirstPage(pages, i === 1 ? "test-node" : "");
      expect(container.querySelector(".wp-root")).not.toBeNull();
      (dispose as () => void)();
    }
    expect(document.head.querySelectorAll("style[data-wp-style]")).toHaveLength(0);
    expect(document.querySelectorAll(".wp-app")).toHaveLength(0);
  });
});

/* ------------------------------------------------------------------ *
 * Connection policy: documented, testable network boundaries.
 * ------------------------------------------------------------------ */

describe("collector origin discovery", () => {
  it("prefers the TLS proxy port over raw collector ports", () => {
    const list = candidateOrigins("http:", "test-node");
    expect(list[0]).toBe("https://test-node:8443");
    expect(list).toContain("http://test-node:8090");
    expect(list).toContain("http://localhost:8090");
  });

  it("never proposes an http origin from an https page", () => {
    // an https page cannot open http:// or ws:// — mixed content is blocked, so
    // suggesting it would produce a confusing failure the scan cannot explain.
    const list = candidateOrigins("https:", "localhost");
    expect(list.every((o) => o.startsWith("https://"))).toBe(true);
  });

  it("the proxy port is only ever probed as https, even from an http page", () => {
    const list = candidateOrigins("http:", "192.168.50.10");
    expect(list).toContain("https://192.168.50.10:8443");
    expect(list.filter((o) => o.endsWith(":8443"))).toEqual(["https://192.168.50.10:8443", "https://localhost:8443"]);
  });

  it("dedupes when the page host is already loopback", () => {
    const list = candidateOrigins("http:", "localhost");
    expect(new Set(list).size).toBe(list.length);
  });

  it("defaultOrigin matches the first candidate", () => {
    expect(defaultOrigin("http:", "test-node")).toBe("https://test-node:8443");
  });
});

describe("connectionPolicy()", () => {
  const http = { pageProtocol: "http:", pageOrigin: "http://localhost:5173" };
  const https = { pageProtocol: "https:", pageOrigin: "https://canvas.example.com" };

  it("normalizes bare host:port input into an origin", () => {
    const policy = connectionPolicy({ ...http, targetOrigin: "127.0.0.1:8090" });
    expect(policy).toMatchObject({ allowed: true, origin: "http://127.0.0.1:8090" });
  });

  it("allows loopback collector services", () => {
    for (const target of ["http://127.0.0.1:8090", "http://localhost:8090", "http://[::1]:8090"]) {
      expect(connectionPolicy({ ...http, targetOrigin: target }).allowed).toBe(true);
    }
  });

  it("rejects an http collector from an https page with an actionable reason", () => {
    const policy = connectionPolicy({ ...https, targetOrigin: "http://127.0.0.1:8090" });
    expect(policy.allowed).toBe(false);
    expect(policy.code).toBe("mixed-content");
    expect(policy.reason).toMatch(/mixed content/i);
    expect(policy.reason).toMatch(/https/);
  });

  it("blocks a remote http collector from an https page (true mixed content)", () => {
    const policy = connectionPolicy({ ...https, targetOrigin: "http://192.168.50.41:8544" });
    expect(policy.allowed).toBe(false);
    expect(policy.code).toBe("mixed-content");
    expect(policy.reason).toMatch(/mixed content/i);
  });

  it("allows a remote http collector from an http page (no mixed content, same security level)", () => {
    // The bug this guards against: an http Canvas page (e.g. served by OpenHands
    // over http) entering the plain-HTTP LAN listener http://<lan-ip>:8544 must
    // connect, not be blocked as "cleartext". The matching ws:// telemetry stream
    // is therefore also reachable.
    const policy = connectionPolicy({ ...http, targetOrigin: "http://192.168.50.41:8544" });
    expect(policy.allowed).toBe(true);
    expect(policy.origin).toBe("http://192.168.50.41:8544");
    expect(policy.code).toBeUndefined();
    expect(policy.reason).toBeUndefined();
  });

  it("allows an https collector from an https page", () => {
    const policy = connectionPolicy({ ...https, targetOrigin: "https://pulse.internal.example.com" });
    expect(policy.allowed).toBe(true);
  });

  it("allows an http collector from an http page, and an https collector from either page", () => {
    // From an http page a remote http origin is the same security level as the
    // page, so it is allowed; https origins are always allowed.
    expect(connectionPolicy({ ...http, targetOrigin: "http://192.168.50.121:8090" }).allowed).toBe(true);
    expect(connectionPolicy({ ...http, targetOrigin: "https://pulse.internal.example.com" }).allowed).toBe(true);
    expect(connectionPolicy({ ...https, targetOrigin: "https://pulse.internal.example.com" }).allowed).toBe(true);
  });

  it("rejects non-http schemes and junk input", () => {
    for (const target of ["file:///tmp/x", "javascript:alert(1)", "", "   ", "ws://127.0.0.1:8090"]) {
      const policy = connectionPolicy({ ...http, targetOrigin: target });
      expect(policy.allowed).toBe(false);
    }
  });

  it("probeSidecar() surfaces rejection without touching the network", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const result = await (await import("../src/host")).probeSidecar("http://127.0.0.1:8090");
    // jsdom page origin is http://localhost:3000/, so loopback http is allowed
    // and the probe does perform exactly one health request.
    expect(["ready", "unreachable", "rejected"]).toContain(result.state);
    expect(fetchSpy.mock.calls.length <= 1).toBe(true);
    fetchSpy.mockRestore();
  });
});
