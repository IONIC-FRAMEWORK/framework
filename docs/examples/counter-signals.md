# Example: Counter (signals)

```ts
import { h, createApp } from "@ionicfw/runtime";
import { signal } from "@ionicfw/signals";

function Counter() {
  const count = signal(0);
  return h(
    "button",
    { onClick: () => count.set(count() + 1) },
    () => `Clicked ${count()} times`,
  );
}

createApp(Counter, { root: "#app" });
```

## Next

→ [File routes](./file-routes.md) · [Signals guide](../guides/signals.md)
