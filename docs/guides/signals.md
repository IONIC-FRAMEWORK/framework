# Guide: Signals

## Patterns

**Derived state** — use `computed`, not effects that write signals.

**Async effects** — guard for staleness; use `onCleanup`.

**Batching** — wrap multi-writes in `batch()` to avoid thrashing.

```ts
import { signal, batch, untrack, peek } from "@ionicfw/signals";

batch(() => {
  a.set(1);
  b.set(2);
});

const silent = untrack(() => a()); // no subscription
const snap = peek(a);
```

## Best practices

- Don’t read signals conditionally inside computeds without understanding graph rules
- Dispose roots with `createRoot` / cleanup in long-lived apps

Package: [`packages/signals`](../../packages/signals/docs/BEST_PRACTICES.md)

## Next

→ [API: Signals](../api/signals.md)
