# Examples — @ionicfw/runtime

## Counter

```ts
import { signal } from "@ionicfw/signals"
import { createApp, h } from "@ionicfw/runtime"

const count = signal(0)

createApp(
  h(
    "button",
    { onClick: () => { count.value++ } },
    () => `Clicked ${count.value}`,
  ),
  { root: document.getElementById("app")! },
)
```

## Keyed list

```ts
const items = signal([
  { id: "a", label: "Alpha" },
  { id: "b", label: "Beta" },
])

createApp(
  () =>
    h(
      "ul",
      null,
      () => items.value.map((item) => h("li", { key: item.id }, item.label)),
    ),
  { root: "#app" },
)
```

## SSR

```ts
import { h, renderToString } from "@ionicfw/runtime"

const html = renderToString(h("h1", { className: "hero" }, "Hello"))
```

## Component

```ts
function Card(props: { title: string; children?: unknown }) {
  return h("section", null, h("h2", null, props.title), props.children as never)
}

createApp(h(Card, { title: "Hi" }, "Body"), { root: "#app" })
```
