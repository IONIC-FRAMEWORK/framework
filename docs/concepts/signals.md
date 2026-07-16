# Signals

IONIC uses **fine-grained Signals** (`@ionicfw/signals`) instead of a virtual DOM diff of the whole tree.

## Mental model

- `signal(value)` — readable/writable cell
- `computed(() => …)` — derived, cached
- `effect(() => …)` — side effects when deps change
- `batch(() => …)` — coalesce updates

```ts
import { signal, computed, effect } from "@ionicfw/signals";

const count = signal(0);
const double = computed(() => count() * 2);
effect(() => console.log(double()));
count.set(2);
```

## Why it matters

Updates touch only subscribers. SSR + selective hydration stay cheap ([reactivity](../architecture/reactivity.md)).

## Next

→ [Signals guide](../guides/signals.md) · [API](../api/signals.md)
