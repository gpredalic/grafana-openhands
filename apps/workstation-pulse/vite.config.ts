import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { stripOptionalPeerRequires, verifyPureEsm } from "./scripts/vite-strip-peer-require";

/**
 * Canvas App build: exactly one self-contained browser ESM file (extension.js).
 * React, framer-motion, lucide and all CSS are bundled into it; no sibling
 * assets, no bare imports, no source maps.
 */
export default defineConfig({
  plugins: [react(), tailwindcss(), stripOptionalPeerRequires(), verifyPureEsm()],
  // Browser ESM: no Node globals. Both VITE_WP_* values are compile-time empty
  // by default so a shared build never bakes in one deployment's address; pass
  // VITE_WP_ORIGIN=https://<host>:<port> to preselect this deployment's
  // collector (the operator can still override it on the connect screen).
  define: {
    "import.meta.env.VITE_WP_HOST": JSON.stringify(process.env.VITE_WP_HOST ?? ""),
    "import.meta.env.VITE_WP_ORIGIN": JSON.stringify(process.env.VITE_WP_ORIGIN ?? ""),
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssCodeSplit: false,
    sourcemap: false,
    lib: {
      entry: resolve(import.meta.dirname, "src/extension.ts"),
      formats: ["es"],
      fileName: () => "extension.js",
    },
    rollupOptions: {
      output: { inlineDynamicImports: true },
    },
  },
});
