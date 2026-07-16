# Architecture — @ionicfw/signals

## Goals

Extremely fast updates, minimal memory, fine-grained dependency graphs, simple DX.

## Core model

```text
signal write
    → notify(node)           // snapshot subscribers
        → subscriber.run()
            → clearDeps
            → track while reading dependents
            → (effects) side effects / cleanup
            → (computed) refresh value, notify downstream
```

- **Pull tracking:** an active `Subscriber` registers edges when a signal/computed is read.
- **Push notify:** writes snapshot the subscriber set (prevents infinite loops when deps are rebuilt mid-notify).
- **Batching:** nested `batch()` coalesces notifies into one flush.
- **Ownership:** `Owner` trees scope nested effects and `onCleanup` for leak-free teardown.

## Modules

| File | Role |
|---|---|
| `graph.ts` | ReactiveNode, Subscriber, Owner, track/notify/batch |
| `signal.ts` | Writable cells |
| `computed.ts` | Lazy derived nodes |
| `effect.ts` | Sync/async effects + generation tokens |
| `scope.ts` | createRoot, onCleanup, onError, batch, untrack |

## Async effects

Dependencies are taken from the synchronous prelude only (before the first `await`). Use:

```ts
let active = true
onCleanup(() => { active = false })
await work()
if (!active) return
```

so stale completions do not mutate state after a newer run.

## Nested signals

`signal(signal(0))` stores an inner signal by reference. Track `outer.value` for reference changes and `outer.value.value` (or the inner signal itself) for nested fine-grained updates.

## Memory

- `dispose()` / `createRoot` dispose clears dep edges both ways.
- Effect re-runs flush previous `onCleanup` hooks and dispose child owners.
- Stale async generations are invalidated via a monotonic counter.
