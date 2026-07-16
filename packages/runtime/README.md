# @ionicfw/runtime

> **Not published to npm yet.** Install from this monorepo via `workspace:*` until the first release.

Fine-grained reactive DOM runtime for IONIC Framework.

**Not a Virtual DOM.** Initial render creates real DOM nodes; Signal updates patch text/attrs surgically; keyed lists use dedicated reconciliation.

## Status

Phase 4 — implemented (client mount, keyed reconcile, SSR string/stream stub).

## Install

```bash
pnpm add @ionicfw/runtime @ionicfw/signals
```

## Quick start

```ts
import { signal } from "@ionicfw/signals"
import { createApp, h } from "@ionicfw/runtime"

const count = signal(0)

createApp(
  h("button", { onClick: () => count.value++ }, () => `Count: ${count.value}`),
  { root: "#app" },
)
```

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [API Reference](./docs/API.md)
- [Examples](./docs/EXAMPLES.md)
- [Best Practices](./docs/BEST_PRACTICES.md)

## Benchmarks

```bash
pnpm --filter @ionicfw/runtime bench
```
