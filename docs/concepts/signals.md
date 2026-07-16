# Concepts: Signals

IONIC uses **fine-grained Signals** (`@ionicfw/signals`) instead of a virtual DOM diff of the whole tree.

## Mental model

- `signal(value)` — readable/writable cell via `.value`
- `computed(() => …)` — derived, cached (also `.value`)
- `effect(() => …)` — side effects when deps change
- `batch(() => …)` — coalesce updates

```ts
import { signal, computed, effect } from "@ionicfw/signals";

const count = signal(0);
const double = computed(() => count.value * 2);
effect(() => console.log(double.value));
count.value = 2;
```

## Why it matters

Updates touch only subscribers. SSR + selective hydration stay cheap ([reactivity](../architecture/reactivity.md)).

## Next

→ [Signals guide](../guides/signals.md) · [API](../api/signals.md)
