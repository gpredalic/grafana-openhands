#!/usr/bin/env node
/* Mirror the dashboard's presentation layer from ../../frontend/src into
   src/shared plus generated App views, so the Canvas App and the standalone SPA
   render identical cards from one source. Run with --check to fail on drift instead of writing. */
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const pkgRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourceRoot = path.resolve(pkgRoot, "..", "..", "frontend", "src");
const targetRoot = path.join(pkgRoot, "src", "shared");

const SHARED_DIRS = ["lib", "components"];
const IGNORE = new Set(["main.tsx", "index.css"]);
/* Stylesheets are mirrored as-is from frontend/src/styles (single design source);
   src/styles.css (App-authored) @imports the mirrored copies. */
const STYLE_FILES = ["tokens.css", "components.css"];

/* Generated views: the App entrypoint reuses the SPA shell with import paths
   rewritten into the mirrored tree, and the design tokens from index.css
   re-scoped under the App root (Canvas owns <html>, so :root/html/body rules
   can never be shipped as-is). */
async function rewriteAppShell(source) {
  return source
    .replace(/from "\.(\/(?:components|lib))\//g, 'from "../shared$1/')
    .replace("export default function App()", "export default function Dashboard()");
}



async function collect(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (IGNORE.has(entry.name)) continue;
    if (entry.isDirectory()) out.push(...(await collect(path.join(dir, entry.name))));
    else out.push(path.relative(sourceRoot, path.join(dir, entry.name)));
  }
  return out;
}

const files = (await Promise.all(SHARED_DIRS.map((d) => collect(path.join(sourceRoot, d))))).flat().sort();
const styleTargets = STYLE_FILES.map((f) => ({ dest: path.join("src", "shared", "styles", f), src: path.join(sourceRoot, "styles", f) }));

async function generated(rel) {
  switch (rel) {
    case "src/app/Dashboard.tsx":
      return rewriteAppShell(await readFile(path.join(sourceRoot, "App.tsx"), "utf8"));

    default:
      return null;
  }
}

const mode = process.argv.includes("--check") ? "check" : "sync";
let drift = 0;
const all = [
  ...files.map((f) => ({ dest: path.join("src", "shared", f), src: path.join(sourceRoot, f) })),
  ...styleTargets,
  { dest: "src/app/Dashboard.tsx", gen: () => generated("src/app/Dashboard.tsx") },
];
for (const entry of all) {
  const src = entry.gen ? Buffer.from(await entry.gen()) : await readFile(entry.src);
  const dstPath = path.join(pkgRoot, entry.dest);
  const dst = await readFile(dstPath).catch(() => null);
  const same = dst !== null && createHash("sha256").update(src).digest("hex") === createHash("sha256").update(dst).digest("hex");
  if (same) continue;
  drift += 1;
  if (mode === "sync") {
    await mkdir(path.dirname(dstPath), { recursive: true });
    await writeFile(dstPath, src);
    console.log(`synced  ${entry.dest}`);
  } else {
    console.error(`DRIFT   ${entry.dest}`);
  }
}
const owned = new Set([
  ...files.map((f) => path.join("src", "shared", f)),
  ...styleTargets.map((t) => t.dest),
  "src/app/Dashboard.tsx",
]);
const listed = await readdir(path.join(pkgRoot, "src"), { recursive: true, withFileTypes: true }).catch(() => []);
const extra = listed
  .filter((e) => e.isFile())
  .map((e) => path.relative(pkgRoot, path.join(e.parentPath ?? e.path, e.name)))
  .filter((f) => !owned.has(f) && (f.startsWith("src/shared/") || f === "src/app/Dashboard.tsx"));
for (const f of extra) {
  drift += 1;
  console.error(`${mode === "sync" ? "removed" : "DRIFT"}    ${f} (not in frontend/src)`);
  if (mode === "sync") await (await import("node:fs/promises")).rm(path.join(pkgRoot, f), { force: true });
}
if (mode === "check" && drift) {
  console.error(`\n${drift} shared file(s) out of sync with frontend/src. Run: npm run sync`);
  process.exit(1);
}
console.log(`${mode}: ${all.length} mirrored files, ${drift} changed`);
