# Your first app

IONIC apps are **filesystem-first**. You write pages under `app/`; the router and compiler discover them.

## Suggested layout

```text
my-app/
├── app/
│   ├── page.tsx          → /
│   ├── about.tsx         → /about
│   ├── layout.tsx
│   └── users/
│       └── [id].tsx      → /users/:id
├── ionic.config.ts       # optional
├── package.json
└── tsconfig.json
```

## Hello page (conceptual)

```tsx
import { h } from "@ionicfw/runtime";

export default function Page() {
  return h("h1", null, "Hello IONIC");
}
```

## Reactivity

```ts
import { signal, effect } from "@ionicfw/signals";

const count = signal(0);
effect(() => {
  console.log("count:", count.value);
});
count.value = 1;
```

See [Signals concept](../concepts/signals.md) and [Signals guide](../guides/signals.md).

## Routing

File `users/[id].tsx` becomes `/users/:id`. Details: [File-based routing](../concepts/file-based-routing.md).

## Best practice

Prefer conventions over config. Only add `ionic.config.ts` when you need non-defaults ([Configuration](../guides/configuration.md)).

## Next

→ [Concepts](../concepts/index.md) · [Examples: Hello world](../examples/hello-world.md)
