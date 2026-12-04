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

## Special files in `app/` (implemented)

| File | Behaviour |
|---|---|
| `index.ts` / `page.ts` | page for the directory URL |
| `about.ts` | `/about` |
| `users/[id].ts` | `/users/:id` → `props.params.id` |
| `docs/[...slug].ts`, `[[...slug]].ts` | catch-all / optional catch-all (`params.slug` is an array) |
| `(group)/x.ts` | URL-invisible folder |
| `layout.ts` | default export wraps all pages below it: `Layout({ children, params })` |
| `route.ts` | HTTP handlers: export `GET`/`POST`/`PUT`/`PATCH`/`DELETE`; return a value (JSON) or a `Response`; other methods → 405 |
| `_anything.ts` or `_folder/` | private: never routed (use for shared modules) |

Pages receive `{ params, query, url }`. Files in `public/` are served at `/` (no dotfiles, traversal-safe).
