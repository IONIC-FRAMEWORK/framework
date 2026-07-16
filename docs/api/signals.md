# API: Signals

Package: `@ionicfw/signals` · [packages/signals/docs/API.md](../../packages/signals/docs/API.md)

## Exports (core)

`signal`, `computed`, `effect`, `batch`, `untrack`, `peek`, `subscribe`, `createRoot`, `onCleanup`, `onError`

## Notes

Zero `@ionicfw/*` dependencies. Notify via snapshot/enqueue + flush — never mutate subscriber sets while iterating.
