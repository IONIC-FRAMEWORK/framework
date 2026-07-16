# Runtime lifecycle

Lifecycle of an IONIC application from process boot through request/page teardown. See [MASTER.md](./MASTER.md) and [runtime.md](./runtime.md).

## Boot (server process)

1. Load `IonicConfig` (defaults + optional `ionic.config.ts`).
2. Resolve `RuntimeAdapter` (`node` first; Bun/Deno later).
3. Read `.ionic/dist/app.manifest.json` (`AppManifest` v1).
4. Register plugin hooks (`server:middleware`, `auth:providers`, …).
5. Create HTTP server (`@ionicfw/server`) with default security middleware.
6. Optionally initialize database pool and auth strategy.
7. Listen on configured host/port.

Cold-start SLO: keep boot work minimal; lazy-load route modules on first use where possible ([performance.md](./performance.md)).

## Per-request lifecycle

```text
accept connection
  → create RequestContext (AsyncLocalStorage)
  → run middleware chain (security headers, auth, plugins)
  → router.match(pathname)
  → branch:
       API  → invoke GET/POST/… handler → serialize response
       PAGE → runtime.renderToStream(page) → pipe HTML
  → on finish/error: append diagnostics if needed; clear RequestContext
```

## SSR render path

1. Resolve page (+ layout chain) from manifest.  
2. Execute server component module from `ssr/` emit.  
3. Stream HTML shell early; continue body as islands resolve.  
4. Embed references to client entry + manifest-needed assets.  
5. Emit hydrate IDs for selective hydration.

## Client lifecycle

1. Browser parses HTML.  
2. Load client entry from `AppManifest.assets.clientEntry`.  
3. `hydrate` binds Signals / events / islands using `AppManifest.hydration`.  
4. Interactive updates flow through `@ionicfw/signals` subscribers.  
5. Soft navigation: dispose previous page effects → mount next page module → update bindings.

## Teardown

| Scope | Actions |
|---|---|
| Page unmount / navigate away | Dispose effects; release island subscriptions |
| Request end | Clear `RequestContext`; end any request-scoped transactions |
| Process shutdown | Close server; drain connections; dispose pools |

## Public runtime APIs (contract)

| API | Role |
|---|---|
| `createApp` | Client mount without prior SSR |
| `hydrate` | Attach reactivity to SSR HTML |
| `renderToString` / `renderToStream` | SSR |
| `nodeRuntimeAdapter` | Filesystem / env bridge |

Related: [rendering-pipeline.md](./rendering-pipeline.md), [data-flow.md](./data-flow.md), [security.md](./security.md).
