# Guide: SSR

Streaming SSR lives in `@ionicfw/server` (HTML generation, hydration markers, SEO head).

## Async page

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

const { html } = await renderPage(Page, {
  metadata: { title: "Home", description: "Welcome" },
});

// Streaming
const response = await renderToResponse(Page, {
  metadata: { title: "Home" },
});
```

## Partial hydration

Mark islands: `Component.$$ionic = { client: true, island: true }`.

## Best practices

- Stream for TTFB; serialize only JSON-safe client data
- Escape all text (runtime/server helpers)
- Full HTTP `createServer` listener is still Phase 7 pending

## Next

→ [API: Server / SSR](../api/server-ssr.md) · [Hydration](../advanced/hydration.md)
