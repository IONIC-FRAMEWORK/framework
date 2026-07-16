# API — @ionicfw/router

## `createFileRouter(options)`

Zero-config entry. Accepts `appDir`, `files`, `lazyLoaders`, `history`, `base`, `notFound`.

## `createRouter(options)`

Low-level router from an explicit `RouteRecord[]`.

### `IonicRouter`

| Method | Description |
|--------|-------------|
| `push(to, opts?)` | Navigate (history push, or replace if `opts.replace`) |
| `replace(to, state?)` | Navigate with history replace |
| `back()` / `forward()` / `go(n)` | History traversal |
| `params()` | Active dynamic params |
| `current()` | `{ location, match }` |
| `match(pathname)` | Resolve without navigating |
| `list()` | Sorted route table |
| `prefetch(to)` | Load lazy module for `to` |
| `beforeEach(hook)` | Register cancelable pre-hook; returns disposer |
| `afterEach(hook)` | Register post-hook; returns disposer |
| `destroy()` | Tear down listeners |

## Parsing helpers

- `parseRoutesFromFiles(files, options?)`
- `filePathToRoute(file)`
- `parsePattern(pattern)`
- `scoreRoute(segments)`
- `resolveLayouts(pageFile, allFiles)`

## Matching

- `matchRoutes(routes, pathname)` → `MatchedRoute | null`
- `matchRoute(routes, pathname)` → `RouteRecord | null`

## History

- `createMemoryHistory(initial?)`
- `createBrowserHistory()`

## File conventions

| File | URL |
|------|-----|
| `page.tsx` / `index.tsx` | directory index |
| `about.tsx` | `/about` |
| `users/[id].tsx` | `/users/:id` |
| `docs/[...slug].tsx` | `/docs/*slug` |
| `docs/[[...slug]].tsx` | `/docs/*slug?` |
| `(group)/x.tsx` | `/x` (group invisible) |
| `layout.tsx` | nested layout (not a route) |
