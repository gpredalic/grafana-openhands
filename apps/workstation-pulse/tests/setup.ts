import { afterEach, vi } from "vitest";

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
class IntersectionObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

// Browser globals only exist in the jsdom environment; a node-environment test
// (the live-transport check) shares this setup file, so every DOM stub is guarded.
if (typeof window !== "undefined") {
  globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
  globalThis.IntersectionObserver ??= IntersectionObserverStub as unknown as typeof IntersectionObserver;

  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;
  }
}

class WebSocketStub {
  static OPEN = 1;
  readyState = 3;
  constructor() {
    /* telemetry sockets are exercised by the transport tests, not the shell */
  }
  close() {}
  send() {}
}
// The live test needs the platform WebSocket, so only the jsdom environment
// gets the stub.
if (typeof window !== "undefined") {
  vi.stubGlobal("WebSocket", WebSocketStub as unknown as typeof WebSocket);
}

afterEach(() => {
  if (typeof localStorage === "undefined" || typeof document === "undefined") return;
  localStorage.clear();
  document.head.querySelectorAll("style[data-wp-style]").forEach((n) => n.remove());
  document.body.innerHTML = "";
});
