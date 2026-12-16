import { mountPulsePage } from "./app/mount";
import type { CanvasExtensionHost } from "./host";

/**
 * Workstation Pulse — OpenHands App for Agent Canvas.
 *
 * Canvas imports this file as a self-contained browser ESM module from a Blob
 * URL and calls activate() with the host API 1 surface. The App contributes
 * exactly one routed page (manifest id "pulse", path "/pulse"); the route
 * remainder below /pulse selects a node, e.g.
 *   /extensions/workstation-pulse/pulse/<node-id>
 */
export function activate(host: CanvasExtensionHost): () => void {
  if (host.apiVersion !== "1") {
    throw new Error(
      `Workstation Pulse requires Agent Canvas host API 1 (this host reports ${JSON.stringify(host.apiVersion)}).`,
    );
  }

  const unregister = host.registerPage("pulse", (context) =>
    mountPulsePage(host, context),
  );

  return () => {
    unregister();
  };
}
