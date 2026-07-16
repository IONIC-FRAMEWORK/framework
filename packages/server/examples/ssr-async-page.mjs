/**
 * Example: async server component page with streaming SSR.
 *
 * Run after build:
 *   node examples/ssr-async-page.mjs
 */

import { h } from "@ionicfw/runtime";
import { collectStream, renderPage } from "../dist/ssr/index.js";

async function getData() {
  await new Promise((r) => setTimeout(r, 1));
  return { title: "Hello from SSR", items: ["Alpha", "Beta", "Gamma"] };
}

async function Page() {
  const data = await getData();
  return h(
    "main",
    null,
    h("h1", null, data.title),
    h(
      "ul",
      null,
      ...data.items.map((item) => h("li", { key: item }, item)),
    ),
  );
}

const buffered = await renderPage(Page, {
  metadata: {
    title: "Async Page",
    description: "Streaming SSR example",
    og: { type: "website" },
  },
  serializeData: () => ({ route: "/example" }),
});

console.log("--- Buffered HTML (first 400 chars) ---");
console.log(buffered.html.slice(0, 400), "...\n");

const streamed = await collectStream(Page, {
  metadata: { title: "Async Page (stream)" },
});

console.log("--- Stream equals buffered:", streamed === buffered.html, "---");
