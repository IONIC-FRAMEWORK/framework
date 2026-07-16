# Runtime architecture

Canonical lifecycle: [runtime-lifecycle.md](./runtime-lifecycle.md). Architecture lock: [MASTER.md](./MASTER.md).

## Goals

- Cold start &lt; 20ms (SLO — measured in later phases)  
- Streaming SSR  
- Selective / partial hydration (not full VDOM rehydrate)  
- Excellent SEO via SSR + static optimization  
- `RuntimeAdapter` for Node now; Bun and Deno later  

## Public surface (Phase 4)

| API | Role |
|---|---|
| `createApp` | Client mount |
| `hydrate` | Attach reactivity to SSR HTML |
| `renderToString` | SSR string |
| `renderToStream` | Streaming SSR |
| `nodeRuntimeAdapter` | Filesystem / env bridge |

## Hydration strategy

1. Server emits HTML; compiler writes **`AppManifest`** hydration map  
2. Client hydrates only interactive regions / islands using hydrate IDs  
3. Signals drive surgical DOM updates — no virtual DOM diff of the whole tree  

## Boundary

Runtime consumes **emitted** modules and **`AppManifest`**. It must never import `@ionicfw/compiler`.
