# @ionicfw/router

> **Not published to npm yet.** Install from this monorepo via `workspace:*` until the first release.

Zero-config, file-based routing for IONIC Framework.

## Install

```bash
pnpm add @ionicfw/router
```

## Quick start

```
app/
 ├── page.tsx
 ├── about.tsx
 ├── layout.tsx
 └── dashboard/
      └── users.tsx
 └── users/
      └── [id].tsx
```

```ts
import { createFileRouter } from "@ionicfw/router";

const router = createFileRouter({
  files: ["page.tsx", "about.tsx", "dashboard/users.tsx", "users/[id].tsx"],
});

await router.push("/dashboard");
router.back();
router.params();   // { id: "…" } when on a dynamic route
router.current();  // { location, match }
```

## Features

- File-based routing (zero config)
- Dynamic, catch-all, and optional catch-all segments
- Nested layouts and route groups `(marketing)`
- Middleware and route guards
- Lazy loading / code splitting / prefetch
- Navigation hooks (`beforeEach` / `afterEach`)
- 404 fallback, redirects, metadata / SEO helpers
- Memory + browser history adapters

SSR is intentionally out of scope for this package version.

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [API](./docs/API.md)
- [Examples](./docs/EXAMPLES.md)
- [Best practices](./docs/BEST_PRACTICES.md)

## Scripts

```bash
pnpm --filter @ionicfw/router build
pnpm --filter @ionicfw/router test
pnpm --filter @ionicfw/router bench
```
