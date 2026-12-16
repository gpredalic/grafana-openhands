/**
 * Copy the built bundle to the location the manifest declares, relative to the
 * app package root. The Agent Server loads `entrypoint` from the installed
 * package directory, so the published file must exist there (generated output
 * is part of what gets installed, not a build-only artifact).
 */
import { copyFileSync, existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(readFileSync(resolve(root, "canvas-extension.json"), "utf8"));
const source = resolve(root, "dist", "extension.js");
const target = resolve(root, manifest.entrypoint);

if (!existsSync(source)) {
  console.error(`ERROR: build output missing: ${source}`);
  process.exit(1);
}
copyFileSync(source, target);
const bytes = statSync(target).size;
console.log(`published ${manifest.entrypoint} (${bytes} bytes) from dist/extension.js`);
