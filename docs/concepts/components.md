# Components

Components are **functions** that return children / VNodes via `@ionicfw/runtime` (`h`, JSX transform).

```ts
import { h, createApp } from "@ionicfw/runtime";
import { signal } from "@ionicfw/signals";

function Counter() {
  const n = signal(0);
  return h("button", { onClick: () => (n.value += 1) }, () => `Count: ${n.value}`);
}

createApp(Counter, { root: "#app" });
```

## Rules of thumb

- Prefer signals for local state
- Keep event handlers out of SSR-serialized props (runtime skips them)
- Use keys when reconciling lists

Package docs: [`packages/runtime/docs`](../../packages/runtime/docs/API.md).

## Next

→ [Runtime API](../api/runtime.md) · [Counter example](../examples/counter-signals.md)
