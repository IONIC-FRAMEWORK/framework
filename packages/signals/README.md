# @ionicfw/signals

> **Status:** Pre-1.0 — **not published to npm yet.** Use this monorepo (`workspace:*`) until the first release. Mature reactivity implementation; package version remains `0.1.0`.

**Zero runtime dependencies.** TypeScript-first. Pull-based tracking, push notify, owner lifecycles, batching, async-aware effects.

## Install

```bash
pnpm add @ionicfw/signals
```

## Quick start

```ts
import { signal, computed, effect, batch } from "@ionicfw/signals"

const count = signal(0)

effect(() => {
  console.log(count.value)
})

const doubled = computed(() => count.value * 2)

count.value++

batch(() => {
  count.value = 10
  count.value = 20
})
```

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [API Reference](./docs/API.md)
- [Examples](./docs/EXAMPLES.md)
- [Best Practices](./docs/BEST_PRACTICES.md)

## Scripts

```bash
pnpm --filter @ionicfw/signals test
pnpm --filter @ionicfw/signals bench
node packages/signals/examples/basic.mjs
```
