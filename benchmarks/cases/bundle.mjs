/**
 * Bundle size of compiled package JS (no extra minify).
 */

import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { metric, skipped } from "../lib/runner.mjs";

/**
 * @param {string} dir
 * @param {string[]} acc
 */
function walkJs(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkJs(full, acc);
    else if (entry.name.endsWith(".js") && !entry.name.endsWith(".test.js")) {
      acc.push(full);
    }
  }
  return acc;
}

/**
 * @param {string} root
 */
export async function runBundle(root) {
  const packages = ["signals", "runtime", "router", "server", "shared"];
  let total = 0;
  const out = [];

  for (const name of packages) {
    const dist = join(root, "packages", name, "dist");
    const files = walkJs(dist);
    if (files.length === 0) {
      out.push(skipped(`bundle.${name}`, "pnpm build"));
      continue;
    }
    let bytes = 0;
    for (const f of files) bytes += statSync(f).size;
    total += bytes;
    out.push(
      metric(`bundle.${name}`, {
        value: bytes / 1024,
        unit: "kB",
        detail: `${files.length} js files`,
      }),
    );
  }

  if (total > 0) {
    out.unshift(
      metric("bundle.total", {
        value: total / 1024,
        unit: "kB",
        detail: "sum of listed package dist/*.js",
      }),
    );
  } else {
    out.unshift(skipped("bundle.total", "pnpm build"));
  }
  return out;
}
