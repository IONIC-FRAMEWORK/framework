/**
 * Minimal usage examples for @ionicfw/signals
 * Run: pnpm --filter @ionicfw/signals exec node examples/basic.mjs
 */
import {
  batch,
  computed,
  createRoot,
  effect,
  onCleanup,
  signal,
} from "../dist/index.js";

const count = signal(0);
const doubled = computed(() => count.value * 2);

effect(() => {
  console.log("count =", count.value, "doubled =", doubled.value);
});

count.value++;
count.value++;

batch(() => {
  count.value = 10;
  count.value = 20;
});

createRoot((dispose) => {
  const nested = signal("hello");
  effect(() => {
    console.log("nested:", nested.value);
    onCleanup(() => console.log("nested cleaned"));
  });
  nested.value = "world";
  dispose();
});

// Async effect with stale guard
const id = signal(1);
effect(async () => {
  const current = id.value;
  let active = true;
  onCleanup(() => {
    active = false;
  });
  await Promise.resolve();
  if (!active) {
    console.log("stale async dropped", current);
    return;
  }
  console.log("async saw", current);
});
id.value = 2;
