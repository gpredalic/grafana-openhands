#!/usr/bin/env node
/* Run the Canvas Extensions static validator against this package.
   Override with WP_VALIDATOR=/path/to/validate-extension.mjs */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const pkg = path.resolve(here, "..");
const candidates = [
  process.env.WP_VALIDATOR,
  "/opt/agent-canvas/node_modules/@openhands/extensions/skills/canvas-extension-api/scripts/validate-extension.mjs",
].filter(Boolean);
const validator = candidates.find((c) => existsSync(c));
if (!validator) {
  console.error("validate-extension.mjs not found. Set WP_VALIDATOR to its path.");
  process.exit(2);
}
const args = [validator, pkg, "--dist", "--marker", process.env.WP_MARKER ?? "workstation-pulse"];
process.exit(spawnSync(process.execPath, args, { stdio: "inherit" }).status ?? 1);
