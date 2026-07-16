/**
 * Cold dynamic import of package entrypoints.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { metric, skipped } from "../lib/runner.mjs";

/**
 * @param {string} root
 */
export async function runStartup(root) {
  const pkgs = [
    ["startup.signals", "packages/signals/dist/index.js"],
    ["startup.runtime", "packages/runtime/dist/index.js"],
    ["startup.router", "packages/router/dist/index.js"],
  ];

  const out = [];
  for (const [name, rel] of pkgs) {
    const full = join(root, rel);
    if (!existsSync(full)) {
      out.push(skipped(name, "pnpm build — dist missing"));
      continue;
    }
    const url = pathToFileURL(full).href + `?t=${Date.now()}`;
    const start = performance.now();
    await import(url);
    const ms = performance.now() - start;
    out.push(
      metric(name, {
        value: ms,
        unit: "ms",
        detail: `import ${rel}`,
      }),
    );
  }

  const ok = out.filter((m) => m.status === "ok");
  if (ok.length) {
    const total = ok.reduce((s, m) => s + m.value, 0);
    out.unshift(
      metric("startup.total", {
        value: total,
        unit: "ms",
        detail: "sum of cold imports",
      }),
    );
  } else {
    out.unshift(skipped("startup.total", "pnpm build"));
  }
  return out;
}
