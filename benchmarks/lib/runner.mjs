/**
 * Timing / memory helpers for reproducible microbenchmarks.
 */

/**
 * @param {() => void | Promise<void>} fn
 * @param {{ warmup?: number; iterations?: number }} [opts]
 */
export async function timeAsync(fn, opts = {}) {
  const warmup = opts.warmup ?? 5;
  const iterations = opts.iterations ?? 50;
  for (let i = 0; i < warmup; i++) await fn();
  const start = performance.now();
  for (let i = 0; i < iterations; i++) await fn();
  const ms = performance.now() - start;
  return {
    totalMs: ms,
    perOpMs: ms / iterations,
    iterations,
  };
}

/**
 * @param {() => void} fn
 * @param {{ warmup?: number; iterations?: number }} [opts]
 */
export function timeSync(fn, opts = {}) {
  const warmup = opts.warmup ?? 20;
  const iterations = opts.iterations ?? 5_000;
  for (let i = 0; i < warmup; i++) fn();
  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const ms = performance.now() - start;
  return {
    totalMs: ms,
    perOpMs: ms / iterations,
    opsPerSec: iterations / (ms / 1000),
    iterations,
  };
}

export function heapUsedMb() {
  return process.memoryUsage().heapUsed / (1024 * 1024);
}

/**
 * @param {() => void | Promise<void>} fn
 */
export async function measureHeapDeltaMb(fn) {
  if (typeof globalThis.gc === "function") globalThis.gc();
  const before = heapUsedMb();
  await fn();
  if (typeof globalThis.gc === "function") globalThis.gc();
  const after = heapUsedMb();
  return { beforeMb: before, afterMb: after, deltaMb: after - before };
}

/**
 * @param {string} name
 * @param {Partial<import("./types.mjs").BenchMetric>} fields
 */
export function metric(name, fields) {
  return {
    name,
    metric: fields.metric ?? name,
    value: fields.value ?? 0,
    unit: fields.unit ?? "ms",
    status: fields.status ?? "ok",
    ...(fields.iterations !== undefined ? { iterations: fields.iterations } : {}),
    ...(fields.detail !== undefined ? { detail: fields.detail } : {}),
    ...(fields.hint !== undefined ? { hint: fields.hint } : {}),
  };
}

export function skipped(name, hint) {
  return metric(name, {
    value: 0,
    unit: "n/a",
    status: "skipped",
    hint: hint ?? "pnpm build",
  });
}
