# API: Signals

Package: `@ionicfw/signals` · [packages/signals/docs/API.md](../../packages/signals/docs/API.md)

## Exports (core)

`signal`, `computed`, `effect`, `batch`, `untrack`, `createRoot`, `onCleanup`, `onError`, `getActiveSub`, `getActiveOwner`

## Access pattern

- Read/write: `sig.value`
- Peek without tracking: `sig.peek()`
- Subscribe: `sig.subscribe(fn)` (returns disposer)

There is **no** top-level `peek()` / `subscribe()` — those live on the signal instance.

## Notes

Zero `@ionicfw/*` dependencies. Notify via snapshot/enqueue + flush — never mutate subscriber sets while iterating.
