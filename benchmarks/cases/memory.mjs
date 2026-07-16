/**
 * Memory — heap used after constructing a large signal graph.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { heapUsedMb, measureHeapDeltaMb, metric, skipped } from "../lib/runner.mjs";

/**
 * @param {string} root
 */
export async function runMemory(root) {
  const entry = join(root, "packages/signals/dist/index.js");
  if (!existsSync(entry)) {
    return [skipped("memory.heap", "pnpm build")];
  }

  const { signal, effect, computed } = await import(pathToFileURL(entry).href);
  const N = 5_000;

  const { afterMb, deltaMb } = await measureHeapDeltaMb(() => {
    const signals = [];
    for (let i = 0; i < N; i++) {
      const s = signal(i);
      const c = computed(() => s.value + 1);
      effect(() => {
        void c.value;
      });
      signals.push(s);
    }
    // keep references so GC does not reclaim during sample
    globalThis.__ionicBenchSignals = signals;
  });

  return [
    metric("memory.heap", {
      value: afterMb,
      unit: "MB",
      detail: `heapUsed after ${N} signals+computed+effects (delta ${deltaMb.toFixed(1)} MB)`,
    }),
    metric("memory.baseline", {
      value: heapUsedMb(),
      unit: "MB",
      detail: "process heapUsed at end of case",
    }),
  ];
}
