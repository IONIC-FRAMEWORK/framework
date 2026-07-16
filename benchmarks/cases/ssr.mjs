/**
 * SSR — renderPage timing.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { metric, skipped, timeAsync } from "../lib/runner.mjs";

/**
 * @param {string} root
 */
export async function runSsr(root) {
  const serverEntry = join(root, "packages/server/dist/ssr/index.js");
  const runtimeEntry = join(root, "packages/runtime/dist/index.js");
  if (!existsSync(serverEntry) || !existsSync(runtimeEntry)) {
    return [skipped("ssr.renderPage", "pnpm build")];
  }

  const { h } = await import(pathToFileURL(runtimeEntry).href);
  const { renderPage } = await import(pathToFileURL(serverEntry).href);

  async function Page() {
    const data = await Promise.resolve({ title: "Bench" });
    return h("main", null, h("h1", null, data.title), h("p", null, "body"));
  }

  const timed = await timeAsync(
    () =>
      renderPage(Page, {
        metadata: { title: "Bench" },
        partialHydration: true,
      }),
    { warmup: 5, iterations: 100 },
  );

  return [
    metric("ssr.renderPage", {
      value: timed.totalMs,
      unit: "ms",
      iterations: timed.iterations,
      detail: `${timed.perOpMs.toFixed(3)} ms/op`,
    }),
  ];
}
