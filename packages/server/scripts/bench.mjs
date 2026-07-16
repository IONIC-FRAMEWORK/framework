/**
 * SSR benchmarks — buffered vs streaming render throughput.
 * Run: pnpm --filter @ionicfw/server bench
 */

import { performance } from "node:perf_hooks";
import { h } from "@ionicfw/runtime";
import { collectStream, renderPage } from "../dist/ssr/index.js";

function bench(label, fn, iterations) {
  for (let i = 0; i < Math.min(20, iterations); i++) fn();
  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const ms = performance.now() - start;
  const per = (ms / iterations) * 1000;
  console.log(
    `${label.padEnd(40)} ${ms.toFixed(2).padStart(8)} ms  ${per.toFixed(3)} µs/op`,
  );
}

async function benchAsync(label, fn, iterations) {
  for (let i = 0; i < Math.min(10, iterations); i++) await fn();
  const start = performance.now();
  for (let i = 0; i < iterations; i++) await fn();
  const ms = performance.now() - start;
  const per = (ms / iterations) * 1000;
  console.log(
    `${label.padEnd(40)} ${ms.toFixed(2).padStart(8)} ms  ${per.toFixed(3)} µs/op`,
  );
}

async function getData(i) {
  return { title: `Page ${i}` };
}

async function AsyncPage(i = 0) {
  const data = await getData(i);
  return h(
    "main",
    null,
    h("h1", null, data.title),
    h("ul", null, h("li", null, "one"), h("li", null, "two"), h("li", null, "three")),
  );
}

function SyncTree(depth, breadth) {
  if (depth <= 0) return h("span", null, "leaf");
  const children = [];
  for (let i = 0; i < breadth; i++) {
    children.push(h("div", { key: i }, SyncTree(depth - 1, breadth)));
  }
  return h("section", null, ...children);
}

console.log("\n@ionicfw/server SSR benchmarks\n");

await benchAsync(
  "renderPage async component",
  () => renderPage(() => AsyncPage(1), { metadata: { title: "Bench" } }),
  200,
);

await benchAsync(
  "renderPage sync tree depth=3 breadth=4",
  () =>
    renderPage(() => SyncTree(3, 4), {
      metadata: { title: "Tree" },
      partialHydration: true,
    }),
  100,
);

await benchAsync(
  "collectStream async component",
  () =>
    collectStream(() => AsyncPage(2), {
      metadata: { title: "Stream" },
    }),
  200,
);

bench(
  "SyncTree build only (no SSR)",
  () => {
    SyncTree(3, 4);
  },
  5000,
);

console.log("\nDone.\n");
