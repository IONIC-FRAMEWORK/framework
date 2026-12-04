/* global document */
/**
 * Performance benchmarks for @ionicfw/runtime
 * Run: pnpm --filter @ionicfw/runtime bench
 */
import { Window } from "happy-dom";
import { signal, batch } from "@ionicfw/signals";
import { createApp, h, renderToString } from "../dist/index.js";

const window = new Window();
Object.assign(globalThis, {
  window,
  document: window.document,
  HTMLElement: window.HTMLElement,
  Element: window.Element,
  Node: window.Node,
});

function bench(name, fn, iterations = 1) {
  fn();
  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const ms = performance.now() - start;
  const per = ms / iterations;
  console.log(
    `${name}: ${ms.toFixed(2)}ms total, ${per.toFixed(4)}ms/op (${iterations} iters)`,
  );
  return per;
}

function largeTree(depth, breadth) {
  if (depth === 0) return h("span", null, "x");
  return h(
    "div",
    { className: "d" },
    ...Array.from({ length: breadth }, () => largeTree(depth - 1, breadth)),
  );
}

console.log("=== @ionicfw/runtime benchmarks ===\n");

bench(
  "cold mount depth=4 breadth=3",
  () => {
    const root = document.createElement("div");
    document.body.appendChild(root);
    const app = createApp(largeTree(4, 3), { root });
    app.unmount();
    root.remove();
  },
  50,
);

{
  const count = signal(0);
  const root = document.createElement("div");
  document.body.appendChild(root);
  createApp(h("span", null, () => String(count.value)), { root });
  bench(
    "reactive text update",
    () => {
      count.value++;
    },
    5000,
  );
  root.remove();
}

{
  const a = signal(0);
  const b = signal(0);
  const root = document.createElement("div");
  document.body.appendChild(root);
  createApp(h("div", null, () => `${a.value}:${b.value}`), { root });
  bench(
    "batched 2-signal update",
    () => {
      batch(() => {
        a.value++;
        b.value++;
      });
    },
    3000,
  );
  root.remove();
}

{
  const items = signal(
    Array.from({ length: 100 }, (_, i) => ({ id: i, label: `Item ${i}` })),
  );
  const root = document.createElement("div");
  document.body.appendChild(root);
  createApp(
    () =>
      h(
        "ul",
        null,
        () => items.value.map((item) => h("li", { key: item.id }, item.label)),
      ),
    { root },
  );
  bench(
    "keyed list reverse (100)",
    () => {
      items.value = [...items.value].reverse();
    },
    200,
  );
  root.remove();
}

bench(
  "SSR renderToString depth=4 breadth=3",
  () => {
    renderToString(largeTree(4, 3));
  },
  100,
);

bench(
  "createApp empty element",
  () => {
    const root = document.createElement("div");
    const app = createApp(h("div"), { root });
    app.unmount();
  },
  1000,
);

console.log("\n=== done ===");
