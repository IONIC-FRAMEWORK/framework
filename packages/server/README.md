# @ionicfw/server

> **Not published to npm yet.** Install from this monorepo via `workspace:*` until the first release.

Streaming SSR engine and HTTP primitives for IONIC Framework.

## Install

```bash
pnpm add @ionicfw/server @ionicfw/runtime
```

## Quick start

```ts
import { h } from "@ionicfw/runtime";
import { renderPage, renderToResponse } from "@ionicfw/server";

async function getData() {
  return { title: "Hello" };
}

export async function Page() {
  const data = await getData();
  return h("h1", null, data.title);
}

// Buffered
const { html } = await renderPage(Page, {
  metadata: { title: "Home", description: "Welcome" },
});

// Streaming (Fetch Response)
const response = await renderToResponse(Page, { stream: true });
```

## Features

- Streaming HTML generation (`streamPage`, `renderToWebStream`)
- Async server components
- Partial / selective hydration markers
- SEO metadata generation
- Error boundaries and loading placeholders
- Payload serialization + client bootstrap
- In-memory SSR cache with TTL
- `createSSRHandler` for Fetch-compatible handlers

Full HTTP listener (`createServer`) lands in a later phase.

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [API](./docs/API.md)
- [Examples](./docs/EXAMPLES.md)
- [Best practices](./docs/BEST_PRACTICES.md)

## Scripts

```bash
pnpm --filter @ionicfw/server build
pnpm --filter @ionicfw/server test
pnpm --filter @ionicfw/server bench
node examples/ssr-async-page.mjs
```
