# Examples — @ionicfw/router

## File tree → routes

```
app/
 ├── page.tsx                 → /
 ├── about.tsx                → /about
 ├── (marketing)/pricing.tsx → /pricing
 ├── users/[id].tsx           → /users/:id
 └── dashboard/
      ├── layout.tsx
      └── users.tsx           → /dashboard/users
```

```ts
import { createFileRouter, createMemoryHistory } from "@ionicfw/router";

const router = createFileRouter({
  files: [
    "page.tsx",
    "about.tsx",
    "(marketing)/pricing.tsx",
    "users/[id].tsx",
    "dashboard/layout.tsx",
    "dashboard/users.tsx",
  ],
  history: createMemoryHistory("/"),
  lazyLoaders: {
    "users/[id].tsx": () => import("./users-id.js"),
  },
});

await router.push("/users/42");
console.log(router.params()); // { id: "42" }
```

## Guards + middleware

```ts
import { createRouter, parseRoutesFromFiles } from "@ionicfw/router";

const routes = parseRoutesFromFiles(["dashboard/users.tsx"]).map((r) => ({
  ...r,
  guard: (ctx) =>
    ctx.params.id === "forbidden"
      ? { redirect: "/login" }
      : true,
  middleware: [
    async (ctx, next) => {
      console.log("enter", ctx.location.pathname);
      return next();
    },
  ],
}));

const router = createRouter({ routes });
```

## Navigation hooks

```ts
router.beforeEach((ctx) => {
  if (ctx.location.pathname.startsWith("/admin") && !authed) {
    return { redirect: "/login" };
  }
});

router.afterEach((ctx) => {
  analytics.page(ctx.location.pathname);
});
```

## Redirects + 404

```ts
const notFound = {
  path: "/__404",
  file: "__404.tsx",
  segments: [{ kind: "static", value: "__404" }],
  score: 0,
  layouts: [],
  groups: [],
};

const router = createRouter({
  routes: parseRoutesFromFiles(["gone.tsx"]).map((r) =>
    r.path === "/gone" ? { ...r, redirect: "/about" } : r,
  ),
  notFound,
});
```

## Prefetch

```ts
await router.prefetch("/users/1");
await router.push("/users/1"); // module already warm
```
