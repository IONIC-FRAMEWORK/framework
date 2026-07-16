# API — @ionicfw/server

## Rendering

| API | Description |
|-----|-------------|
| `renderPage(root, options?)` | Full HTML document + manifest + payload |
| `renderPageBody(root, options?)` | Body fragment + manifest |
| `streamPage(root, options?)` | Async generator of HTML chunks |
| `collectStream(root, options?)` | Join stream to string |
| `renderToWebStream(root, options?)` | `ReadableStream<Uint8Array>` |
| `renderToResponse(root, options?)` | Fetch `Response` with streaming body |

## Hydration

| API | Description |
|-----|-------------|
| `HydrationRegistry` | Allocate hydrate / island IDs |
| `generateClientBootstrap(manifest, payload)` | Inline `<script>` bootstrap |
| `selectHydrationTargets(manifest)` | Client-side island query (browser) |
| `readBootstrapGlobal()` | Read `window.__IONIC__` (browser) |

## Metadata & cache

| API | Description |
|-----|-------------|
| `resolveMetadata(input)` | Resolve static or async metadata |
| `getCached` / `setCached` / `clearCache` | SSR response cache |

## HTTP

| API | Description |
|-----|-------------|
| `createSSRHandler({ render, stream?, ...ssr })` | `(Request) => Response` |
| `createServer(options)` | Phase 7 — not implemented yet |

## Component markers

Mark client islands on components:

```ts
MyWidget.$$ionic = { client: true, island: true, loading: LoadingSkeleton };
```

## Options (`SSRRenderOptions`)

- `metadata` — SEO tags
- `clientEntry` — client bundle URL in manifest
- `partialHydration` — default `true`
- `cache` — `{ key, ttlMs, tags }`
- `serializeData` — async data embedded for client
- `requestUrl` — cache key default
