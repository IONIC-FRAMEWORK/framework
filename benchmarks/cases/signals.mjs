/**
 * Signals — write / effect update rates.
 */

import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { metric, skipped, timeSync } from "../lib/runner.mjs";

/**
 * @param {string} root
 */
export async function runSignals(root) {
  const entry = join(root, "packages/signals/dist/index.js");
  if (!existsSync(entry)) {
    return [skipped("signals.write", "pnpm build")];
  }

  const { signal, effect, batch } = await import(pathToFileURL(entry).href);

  const s = signal(0);
  const writeTimed = timeSync(() => {
    s.value++;
  }, { warmup: 100, iterations: 50_000 });

  const s2 = signal(0);
  effect(() => {
    void s2.value;
  });
  const effectTimed = timeSync(() => {
    s2.value++;
  }, { warmup: 50, iterations: 20_000 });

  const a = signal(0);
  const b = signal(0);
  const batchTimed = timeSync(() => {
    batch(() => {
      a.value++;
      b.value++;
    });
  }, { warmup: 50, iterations: 20_000 });

  return [
    metric("signals.write", {
      value: writeTimed.opsPerSec,
      unit: "ops/s",
      iterations: writeTimed.iterations,
      detail: "no subscribers",
    }),
    metric("signals.effectWrite", {
      value: effectTimed.opsPerSec,
      unit: "ops/s",
      iterations: effectTimed.iterations,
      detail: "1 effect",
    }),
    metric("signals.batch", {
      value: batchTimed.opsPerSec,
      unit: "ops/s",
      iterations: batchTimed.iterations,
    }),
  ];
}
