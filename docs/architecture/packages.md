# Package responsibility matrix

Updated for the complete architecture lock. See [MASTER.md](./MASTER.md) and [dependency-graph.md](./dependency-graph.md).

| Package | Responsibility | May depend on | Must not depend on |
|---|---|---|---|
| `@ionicfw/shared` | Result, diagnostics, meta, errors, **IonicPlugin / HookName**, **AppManifest / HydrationManifest types**, **IonicConfig**, **RequestContext types** | — | any other package |
| `@ionicfw/signals` | Reactive primitives | — | any other package |
| `@ionicfw/compiler` | Parse, IR, optimize, emit, serialize, **manifest** | shared | runtime, router, ui |
| `@ionicfw/runtime` | JSX runtime, hydration, SSR, RuntimeAdapter | signals, shared | compiler |
| `@ionicfw/router` | File-based routing | runtime, shared | compiler |
| `@ionicfw/server` | Streaming SSR, HTTP handlers, **RequestContext host** | router, runtime, shared | compiler |
| `@ionicfw/database` | ORM facade + adapters | shared | runtime |
| `@ionicfw/auth` | Providers, sessions/JWT, RBAC | server, shared | compiler |
| `@ionicfw/deploy` | Deploy target adapters | shared | runtime |
| `@ionicfw/ai` | Provider plugins + command surface | shared | runtime |
| `@ionicfw/cli` | Developer commands (orchestrator) | shared (compiler/runtime/deploy/ai when those phases wire in) | — |
| `@ionicfw/devtools` | Diagnostics UX / overlay protocol | runtime, shared | compiler |
| `@ionicfw/ui` | Theme, animation helpers, a11y | signals, runtime, shared | compiler |

## Hard boundaries

1. **Compiler ↔ Runtime:** never import each other. Communication is emitted code + **`AppManifest`**.
2. **Signals purity:** `@ionicfw/signals` stays free of framework packages.
3. **App imports:** applications import `@ionicfw/*` entrypoints only — not internals.
4. **CLI:** orchestrates; does not reimplement compiler/runtime logic.

## Planned types in shared (not separate packages)

Avoid package sprawl. These live in `@ionicfw/shared` until a publish-boundary need appears:

- `IonicPlugin`, `HookName`, `PluginApi`  
- `AppManifest`, hydration map types  
- `IonicConfig`  
- `RequestContext` interface (implementation in `server`)  

Related: [folder-structure.md](./folder-structure.md), [plugin-system.md](./plugin-system.md).
