# Guide: Router

## Create a file router

```ts
import { createFileRouter, createMemoryHistory } from "@ionicfw/router";

const router = createFileRouter({
  files: ["page.tsx", "about.tsx", "users/[id].tsx"],
  history: createMemoryHistory("/"),
});

await router.push("/about");
router.params();
router.current();
```

## Guards and hooks

```ts
router.beforeEach((ctx) => {
  if (ctx.location.pathname.startsWith("/admin")) {
    return { redirect: "/login" };
  }
});
```

## Best practices

- Prefer static siblings over dynamic collisions (`users/new` vs `users/[id]`)
- Prefetch likely navigations
- Use memory history in tests

## Next

→ [API: Router](../api/router.md) · [File routes example](../examples/file-routes.md)
