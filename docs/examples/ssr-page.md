# Example: SSR page

```ts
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
  metadata: { title: "Products", description: "Catalog" },
});
```

Also: `packages/server/examples/ssr-async-page.mjs`
