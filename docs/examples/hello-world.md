# Example: Hello world

See also [`examples/hello-world`](../../examples/hello-world/).

```ts
import { h, createApp } from "@ionicfw/runtime";

function App() {
  return h("h1", null, "Hello IONIC");
}

createApp(App, { root: "#app" });
```

## Next

→ [Counter](./counter-signals.md)
