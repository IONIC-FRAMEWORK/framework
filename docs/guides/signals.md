# Guide: Signals

## Patterns

**Derived state** — use `computed`, not effects that write signals.

**Async effects** — guard for staleness; use `onCleanup`.

**Batching** — wrap multi-writes in `batch()` to avoid thrashing.

```ts
import { signal, batch, untrack } from "@ionicfw/signals";

const a = signal(0);
const b = signal(0);

batch(() => {
  a.value = 1;
  b.value = 2;
});

const silent = untrack(() => a.value); // no subscription
const snap = a.peek();
```

## Best practices

- Don’t read signals conditionally inside computeds without understanding graph rules
- Dispose roots with `createRoot` / cleanup in long-lived apps

Package: [`packages/signals`](../../packages/signals/docs/BEST_PRACTICES.md)

## Next

→ [API: Signals](../api/signals.md)
