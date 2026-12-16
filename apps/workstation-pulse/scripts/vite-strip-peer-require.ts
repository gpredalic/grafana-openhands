import type { Plugin } from "vite";
/**
 * Two build guarantees for the Canvas entrypoint, which must be pure,
 * self-contained browser ESM.
 *
 * 1. `stripOptionalPeerRequires()` (enforce: "pre") rewrites framer-motion's
 *    optional peer load. That library calls `require()` on a specifier it
 *    builds by string concatenation to dodge static bundler resolution
 *    (dist/es/render/dom/utils/filter-props.mjs). In a browser ESM module the
 *    call throws ReferenceError and framer-motion falls back to its own prop
 *    filter — behaviourally fine, but the literal `require(` fails the Canvas
 *    Extensions validator, which forbids CommonJS in an entrypoint. Rewriting
 *    it to a declared local stub makes the fallback explicit instead of
 *    relying on an undeclared name. Any other require in those modules is a
 *    bundling bug and fails the build.
 *
 * 2. `verifyPureEsm()` (enforce: "post") inspects the FINAL chunk, after every
 *    other plugin and the minifier, and fails if any CommonJS token, bare
 *    import, source-map reference or sibling-asset URL survives.
 */

const STUB_NAME = "__wpPeerRequireUnavailable";
const STUB_DECL = `var ${STUB_NAME} = (id) => { throw new Error("optional peer dependency not bundled: " + id); };`;

/** The only peer allowed to be stubbed; matched on module text because the
 *  specifier is split across concatenated literals. */
const OPTIONAL_PEER_PATTERN = /@emotion\/is-prop-/;

/** Modules whose optional peer `require()` may be stubbed. */
const STUB_TARGETS = [/framer-motion/, /motion-dom/, /motion-utils/];

export function stripOptionalPeerRequires(): Plugin {
  return {
    name: "workstation-pulse-strip-peer-require",
    apply: "build" as const,
    enforce: "pre" as const,
    transform(code: string, id: string): { code: string; map: null } | null {
      if (!STUB_TARGETS.some((pattern) => pattern.test(id))) return null;
      if (!/\brequire\s*\(/.test(code)) return null;
      if (!OPTIONAL_PEER_PATTERN.test(code)) {
        const specifiers = [...code.matchAll(/\brequire\s*\(\s*([^)]{1,80})\)/g)].map((m) => m[1].trim());
        this.error(
          `${id} requires ${specifiers.join(", ") || "an unresolvable specifier"}; ` +
            "bundle the dependency instead of stubbing it.",
        );
      }
      return { code: `${STUB_DECL}\n${code.replace(/\brequire\s*\(/g, `${STUB_NAME}(`)}`, map: null };
    },
  };
}

const FORBIDDEN: Array<[RegExp, string]> = [
  [/\brequire\s*\(/, "runtime require()"],
  [/\bmodule\.exports\b/, "CommonJS module.exports"],
  [/\bimport\s*\(/, "runtime dynamic import"],
  [/sourceMappingURL=/, "source-map reference"],
  [/\bnew URL\(\s*["']\.?\.?\//, "relative URL asset"],
  [/^import\s+[^"']*from\s+["'][^.\/]/m, "bare browser import"],
  [/^export\s+[^;]*?\sfrom\s+["'][^.\/]/m, "re-exported dependency"],
];

export function verifyPureEsm(): Plugin {
  return {
    name: "workstation-pulse-verify-pure-esm",
    apply: "build" as const,
    enforce: "post" as const,
    renderChunk(code: string, chunk: { fileName: string }): null {
      if (!chunk.fileName.endsWith(".js")) return null;
      const problems: string[] = [];
      for (const [pattern, label] of FORBIDDEN) {
        const hits = code.match(pattern);
        if (hits) problems.push(`${label} x${hits.length}`);
      }
      if (problems.length) {
        this.error(`${chunk.fileName} is not a self-contained browser ESM chunk: ${problems.join("; ")}`);
      }
      return null;
    },
  };
}
