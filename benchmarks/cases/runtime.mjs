/**
 * Runtime microbench — renderToString of a small tree.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { metric, skipped, timeSync } from "../lib/runner.mjs";

/**
 * @param {string} root
 */
export async function runRuntime(root) {
  const entry = join(root, "packages/runtime/dist/index.js");
  if (!existsSync(entry)) {
    return [skipped("runtime.renderToString", "pnpm build")];
  }

  const { h, renderToString } = await import(pathToFileURL(entry).href);

  function tree(depth, breadth) {
    if (depth <= 0) return h("span", null, "x");
    const kids = [];
    for (let i = 0; i < breadth; i++) {
      kids.push(h("div", { key: String(i) }, tree(depth - 1, breadth)));
    }
    return h("section", null, ...kids);
  }

  const vnode = tree(3, 4);
  const timed = timeSync(() => {
    renderToString(vnode);
  }, { warmup: 50, iterations: 2_000 });

  return [
    metric("runtime.renderToString", {
      value: timed.totalMs,
      unit: "ms",
      iterations: timed.iterations,
      detail: `${timed.perOpMs.toFixed(4)} ms/op · depth=3 breadth=4`,
    }),
    metric("runtime.renderToString.ops", {
      value: timed.opsPerSec,
      unit: "ops/s",
      iterations: timed.iterations,
    }),
  ];
}
