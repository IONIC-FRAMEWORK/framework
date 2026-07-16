# Reactivity model

IONIC uses **fine-grained Signals** (`@ionicfw/signals`), not Redux and not React Context as the primary state model. Architecture lock: [MASTER.md](./MASTER.md). Rendering path: [rendering-pipeline.md](./rendering-pipeline.md).

## Public primitives

```ts
const counter = signal(0)
counter.value++
counter.subscribe((v) => console.log(v))

const doubled = computed(() => counter.value * 2)
effect(() => {
  console.log(doubled.value)
})

batch(() => {
  counter.value = 1
  counter.value = 2
})
```

## Design goals

- Tiny implementation, **zero** framework deps in `@ionicfw/signals`
- Automatic dependency tracking for `computed` / `effect`
- Owner-scoped lifecycle (`createRoot`, `onCleanup`) for leak prevention
- Async effects with sync-only tracking + stale guards
- Compatible with compiler IR nodes: `signal_read`, `signal_write`, `computed`, `effect`
- Selective hydration: only interactive islands attach listeners

## Anti-patterns

- Do not introduce a global Flux store by default
- Do not require Provider trees for local UI state
- Do not couple signals to the DOM in the signals package

See package docs: [packages/signals/docs/ARCHITECTURE.md](../../packages/signals/docs/ARCHITECTURE.md).
