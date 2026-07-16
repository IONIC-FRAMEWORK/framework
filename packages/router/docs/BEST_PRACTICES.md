# Best practices — @ionicfw/router

## Prefer file conventions

Keep route structure in `app/`. Avoid hand-maintained route tables unless you need runtime registration.

## Ranked collisions

Put static siblings beside dynamic segments (`users/new.tsx` + `users/[id].tsx`). Scoring prefers static automatically.

## Lazy load heavy pages

Attach `lazyLoaders` (or `RouteRecord.lazy`) for large screens, and `prefetch` on hover/visibility when navigation is likely.

## Keep guards pure

Guards should decide allow / deny / redirect. Side effects belong in middleware or `afterEach`.

## Metadata

Export `meta` from page modules (or set `RouteRecord.meta`) for title / description / Open Graph. Client document updates only — pair with SSR later for crawlers.

## Base path

Set `base` when the app is not served from `/` (e.g. `/docs`).

## Memory history in tests

Always inject `createMemoryHistory` in unit tests — never touch `window.history` in Node.

## Bundle size

Import only what you need (`createFileRouter` alone is enough for most apps). Tree-shake helpers when bundling.
