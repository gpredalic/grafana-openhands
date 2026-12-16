import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";

import styles from "../styles.css?inline";
import { PulseApp, configureAppThemeHost } from "./PulseApp";
import { pulse } from "../shared/lib/store";
import { clearTransport } from "../host";
import type { CanvasExtensionHost } from "../host";

const STYLE_ATTR = "data-wp-style";
const BASE_PAGE = "/extensions/workstation-pulse/pulse";

/* One mount per Canvas page visit: Canvas disposes the previous mount and
 * clears the container before invoking us again with a new route remainder. */
export function mountPulsePage(
  host: CanvasExtensionHost,
  context: { container: HTMLElement; path: string; navigate: (path: string) => void },
): () => void {
  const { container, path, navigate } = context;

  const style = document.createElement("style");
  style.setAttribute(STYLE_ATTR, host.extension.name);
  style.textContent = styles;
  document.head.append(style);

  const root = document.createElement("div");
  root.className = "wp-app";
  container.append(root);

  const shell = document.createElement("div");
  shell.className = "wp-root";
  // Tokens are scoped to .wp-root[data-theme], so the theme host has to paint
  // that element — painting the .wp-app wrapper leaves every switch a no-op.
  // Start from the stored preference rather than a hardcoded dark.
  const theme = configureAppThemeHost(shell);
  shell.dataset.theme = theme;
  root.append(shell);

  let reactRoot: Root | null = createRoot(shell);
  reactRoot.render(
    <StrictMode>
      <PulseApp host={host} route={path} navigate={navigate} />
    </StrictMode>,
  );

  // Deep-linking: keep the node id in the Canvas URL, nothing else is ambient.
  const focus = path.split("/")[0];
  void focus;

  return () => {
    const teardown = () => {
      reactRoot?.unmount();
      reactRoot = null;
      pulse.reset();
      clearTransport();
      style.remove();
      root.remove();
    };
    teardown();
  };
}

export function pageBase(name: string): string {
  return BASE_PAGE.replace("workstation-pulse", name);
}
