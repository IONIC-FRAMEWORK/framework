# File-based routing

Routes come from the `app/` directory — zero router config for common cases.

```text
app/page.tsx                 → /
app/about.tsx                → /about
app/users/[id].tsx           → /users/:id
app/(marketing)/pricing.tsx  → /pricing  (group invisible)
```

## Features

- Dynamic segments, catch-alls, layouts, route groups
- Guards, middleware, prefetch, metadata helpers
- Client navigation: `router.push`, `params()`, `current()`

```ts
import { createFileRouter } from "@ionicfw/router";

const router = createFileRouter({
  files: ["page.tsx", "users/[id].tsx"],
});
await router.push("/users/42");
```

## Next

→ [Router guide](../guides/router.md) · [API](../api/router.md)
