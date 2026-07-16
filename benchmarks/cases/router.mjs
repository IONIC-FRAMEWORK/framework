/**
 * Router — match + push throughput.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { metric, skipped, timeAsync, timeSync } from "../lib/runner.mjs";

/**
 * @param {string} root
 */
export async function runRouter(root) {
  const entry = join(root, "packages/router/dist/index.js");
  if (!existsSync(entry)) {
    return [skipped("router.match", "pnpm build")];
  }

  const {
    parseRoutesFromFiles,
    matchRoutes,
    createRouter,
    createMemoryHistory,
  } = await import(pathToFileURL(entry).href);

  const files = [];
  for (let i = 0; i < 50; i++) {
    files.push(`s${i}/page.tsx`);
    files.push(`s${i}/item/[id].tsx`);
  }
  const routes = parseRoutesFromFiles(files);
  const paths = ["/s0", "/s25/item/abc", "/missing"];

  const matchTimed = timeSync(() => {
    for (const p of paths) matchRoutes(routes, p);
  }, { warmup: 100, iterations: 5_000 });

  const history = createMemoryHistory("/");
  const router = createRouter({ routes, history });
  const pushTimed = await timeAsync(
    () => router.push("/s10/item/x"),
    { warmup: 10, iterations: 200 },
  );

  return [
    metric("router.match", {
      value: matchTimed.totalMs,
      unit: "ms",
      iterations: matchTimed.iterations,
      detail: `${matchTimed.opsPerSec.toFixed(0)} batch/s · ${routes.length} routes`,
    }),
    metric("router.push", {
      value: pushTimed.totalMs,
      unit: "ms",
      iterations: pushTimed.iterations,
      detail: `${pushTimed.perOpMs.toFixed(3)} ms/op`,
    }),
  ];
}
