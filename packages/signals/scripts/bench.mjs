/**
 * Benchmarks for @ionicfw/signals
 * Run: pnpm --filter @ionicfw/signals bench
 */
import { batch, computed, effect, signal } from "../dist/index.js";

function bench(name, fn, iterations) {
  fn(); // warmup
  const start = performance.now();
  for (let i = 0; i < iterations; i++) fn();
  const ms = performance.now() - start;
  console.log(
    `${name}: ${ms.toFixed(2)}ms total, ${(ms / iterations).toFixed(4)}ms/op (${iterations} iters)`,
  );
}

console.log("=== @ionicfw/signals benchmarks ===\n");

bench(
  "signal write (no subscribers)",
  (() => {
    const s = signal(0);
    return () => {
      s.value++;
    };
  })(),
  50_000,
);

{
  const s = signal(0);
  effect(() => {
    void s.value;
  });
  bench(
    "signal write (1 effect)",
    () => {
      s.value++;
    },
    20_000,
  );
}

{
  const s = signal(0);
  for (let i = 0; i < 10; i++) {
    effect(() => {
      void s.value;
    });
  }
  bench(
    "signal write (10 effects)",
    () => {
      s.value++;
    },
    10_000,
  );
}

{
  const s = signal(1);
  const c = computed(() => s.value * 2);
  effect(() => {
    void c.value;
  });
  bench(
    "signal → computed → effect",
    () => {
      s.value++;
    },
    10_000,
  );
}

{
  const a = signal(0);
  const b = signal(0);
  effect(() => {
    void a.value;
    void b.value;
  });
  bench(
    "batch 2 writes / 1 effect",
    () => {
      batch(() => {
        a.value++;
        b.value++;
      });
    },
    10_000,
  );
}

{
  const signals = Array.from({ length: 100 }, () => signal(0));
  effect(() => {
    let sum = 0;
    for (let i = 0; i < signals.length; i++) sum += signals[i].value;
    void sum;
  });
  bench(
    "update 1 of 100 tracked signals",
    () => {
      signals[0].value++;
    },
    5_000,
  );
}

console.log("\n=== done ===");
