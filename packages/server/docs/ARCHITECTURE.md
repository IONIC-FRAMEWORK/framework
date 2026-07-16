# Architecture — @ionicfw/server

## Responsibility

Streaming SSR for IONIC pages: HTML generation, hydration manifests, client bootstrap payloads, and Fetch-compatible handlers. HTTP listening is deferred; SSR is production-ready within this package.

## Pipeline

```text
Page (async/sync)  →  renderer  →  HTML + hydration markers
                              ↓
                    serializer  →  embedded JSON payload
                              ↓
                 client-runtime  →  window.__IONIC__ bootstrap
                              ↓
                    streaming   →  progressive chunks / ReadableStream
```

## Modules

| Module | Role |
|--------|------|
| `ssr/renderer` | Tree walk, async components, islands, markers |
| `ssr/streaming` | Progressive HTML, Web streams, Response helper |
| `ssr/hydration` | HydrationRegistry + manifest |
| `ssr/serializer` | Safe JSON embedding, prop stripping |
| `ssr/client-runtime` | Bootstrap script + client read helpers |
| `ssr/metadata` | SEO `<head>` generation |
| `ssr/cache` | TTL cache for rendered pages |
| `ssr/error-boundary` | Fail-soft rendering |
| `http/` | Request types, `createSSRHandler`, server stub |

## Boundaries

- Depends on `@ionicfw/runtime` for JSX types and HTML escaping only.
- Never imports `@ionicfw/compiler`.
- Client bundles consume bootstrap JSON + emitted client entry — not server internals.

## Performance

- Streaming sends the document shell before async data resolves.
- Partial hydration limits client JS to island roots.
- Serializer strips functions/symbols — minimal payload size.

Related: [runtime-lifecycle.md](../../docs/architecture/runtime-lifecycle.md), [rendering-pipeline.md](../../docs/architecture/rendering-pipeline.md).
