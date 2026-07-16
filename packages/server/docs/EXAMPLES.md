# Examples — @ionicfw/server

## Async page (user example)

```tsx
import { h } from "@ionicfw/runtime";
import { renderPage } from "@ionicfw/server";

async function getData() {
  return { title: "Products" };
}

export async function Page() {
  const data = await getData();
  return h("h1", null, data.title);
}

const { html, manifest } = await renderPage(Page, {
  metadata: { title: data.title, description: "Product listing" },
});
```

## Streaming handler

```ts
import { createSSRHandler } from "@ionicfw/server";
import { Page } from "./page.js";

export const GET = createSSRHandler({
  render: Page,
  stream: true,
  metadata: { title: "Streamed" },
  clientEntry: "/assets/client.js",
});
```

## Partial hydration island

```ts
import { h, type Component } from "@ionicfw/runtime";

const Counter: Component & { $$ionic?: { client: true } } = () =>
  h("button", { onClick: () => {} }, "0");

Counter.$$ionic = { client: true };

export function Page() {
  return h("article", null, h("h1", null, "Static"), h(Counter, null));
}
```

## Error boundary

```ts
import { withErrorBoundary, renderPage } from "@ionicfw/server";

const body = await withErrorBoundary(async () => renderRiskyTree());
```

See also: [examples/ssr-async-page.mjs](../examples/ssr-async-page.mjs)
