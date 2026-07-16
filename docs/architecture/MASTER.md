# IONIC Framework — Master Architecture

**Status: Architecture Locked** (complete design, documentation only)  
**Scope:** `@ionicfw/*` — AI-first, zero-config, ultra-fast full-stack TypeScript framework  
**Non-goals:** React compatibility layer; VDOM; wrapping Vite/Webpack as a public API

This document is the canonical architecture. Topic deep-dives live alongside it in this folder. Implementation follows the gated roadmap in [../roadmap.md](../roadmap.md) and must not contradict this lock.

---

## 1. Locked decisions

| Topic | Decision |
|---|---|
| Rendering | Fine-grained Signals + custom JSX; **no VDOM** |
| Compiler ↔ Runtime bridge | **`AppManifest`** JSON artifact (routes, islands, assets, hydration map); never direct package imports across the boundary |
| Plugin model | Hook-based `IonicPlugin` in `@ionicfw/shared`; hosts in CLI and server |
| Request scope | `RequestContext` (AsyncLocalStorage on Node) carries auth, db handle, diagnostics |
| Config | Zero-config defaults; optional `ionic.config.ts` validated against hand-written `IonicConfig` types in shared (no Zod runtime dependency) |
| Compiler today | TypeScript reference implementation with stable IR v1 |
| Rust path | JSON Schema first, then binary; swap stages via `CompilerPipeline`; `IONIC_COMPILER=ts\|rust` |
| New packages in this design lock | **None** — reserve `crates/` and `schemas/ir/` in the tree, populate when needed |
| npm scope | `@ionicfw/*` |
| Monorepo | pnpm workspaces + Turborepo |
| Runtime host | Node.js first via `RuntimeAdapter`; Bun/Deno later |

### Review improvements over Phase 1 stubs

1. **`AppManifest`** — explicit compiler→runtime contract.
2. **Framework-wide plugins** — not AI-only (deploy, auth, db, ai, cli, build, middleware).
3. **`RequestContext`** — no god-objects passed through handlers.
4. **Compiler internal modules** — `parse`, `ir`, `optimize`, `emit`, `serialize`, `manifest` inside one package.
5. **Security defaults** documented before auth/database implementation.
6. **IR contract tests** as a first-class testing pillar for Rust migration.

---

## 2. Principles

1. Zero configuration for common paths  
2. Maximum performance (cold start, HMR, tiny ESM)  
3. AI-first DX without locking to one model vendor  
4. Strict TypeScript, SOLID, clean package boundaries  
5. Modular publishable packages with minimal dependencies  
6. Beautiful diagnostics with hints and auto-fix IDs  
7. Security defaults that fail closed  

---

## 3. System context

```text
Developer
   │ ionic create | dev | build | deploy | ai | doctor
   ▼
@ionicfw/cli  ──► compiler / deploy / ai / runtime (orchestration only)
   │
   ▼
Application (app/) ──build──► .ionic/dist + app.manifest.json
   │
   ▼
@ionicfw/server + router + auth + database + runtime
   │
   ▼
Browser (selective hydration via Signals)
```

---

## 4. Topic index

| Document | Contents |
|---|---|
| [folder-structure.md](./folder-structure.md) | Repo tree, app layout, rationale |
| [packages.md](./packages.md) | Package responsibility matrix |
| [dependency-graph.md](./dependency-graph.md) | Allowed edges, hard boundaries |
| [data-flow.md](./data-flow.md) | HTTP, build, AI data paths |
| [rendering-pipeline.md](./rendering-pipeline.md) | TSX → IR → DOM/SSR |
| [build-pipeline.md](./build-pipeline.md) | `ionic build`, artifacts, HMR |
| [runtime-lifecycle.md](./runtime-lifecycle.md) | Boot → hydrate → teardown |
| [cli-lifecycle.md](./cli-lifecycle.md) | Command dispatch, doctor, create |
| [plugin-system.md](./plugin-system.md) | Hooks, discovery, specialized providers |
| [compiler-ir.md](./compiler-ir.md) | IR v1, pipeline, Rust migration |
| [reactivity.md](./reactivity.md) | Signals model |
| [runtime.md](./runtime.md) | SSR, streaming, adapters |
| [ai-providers.md](./ai-providers.md) | AI provider interface |
| [performance.md](./performance.md) | SLOs and levers |
| [security.md](./security.md) | Threat model and defaults |
| [testing-strategy.md](./testing-strategy.md) | Pyramid and contract tests |
| [conventions.md](./conventions.md) | Zero-config app conventions |

---

## 5. AppManifest (compiler → runtime contract)

`AppManifest` is the only durable bridge from build to runtime. It is emitted as `.ionic/dist/app.manifest.json`.

Conceptual shape (authoritative types will live in `@ionicfw/shared` when Phase 2+/3 lands):

```ts
interface AppManifest {
  version: 1
  routes: Array<{
    path: string
    kind: "page" | "api" | "layout"
    module: string          // emitted module id
    islands?: string[]      // island chunk ids
  }>
  assets: { clientEntry: string; css: string[]; publicBase: string }
  hydration: {
    /** Map hydrate id → island or binding descriptor */
    nodes: Record<string, { islandId?: string; kind: "text" | "attr" | "event" | "island" }>
  }
  buildId: string
}
```

**Rules**

- Runtime and server **read** the manifest; they never import `@ionicfw/compiler`.
- Compiler **writes** the manifest; it never imports `@ionicfw/runtime`.
- Client bundles must not embed server-only module graphs (see [security.md](./security.md)).

---

## 6. RequestContext

Per-request scoped state, implemented with Node `AsyncLocalStorage` in `@ionicfw/server`:

```ts
interface RequestContext {
  requestId: string
  request: IonicRequest      // defined by server
  user: AuthUser | null      // filled by auth middleware
  db: DatabaseClient | null  // lazy or injected
  diagnostics: Diagnostic[]
}
```

Handlers and loaders read context via `getRequestContext()` — they do not receive a mega-bag of framework services as positional args.

---

## 7. Folder structure (summary)

See [folder-structure.md](./folder-structure.md) for the full tree. Highlights:

- `packages/*` — publishable framework packages  
- `schemas/ir/` — IonicIR JSON Schema (Rust contract)  
- `crates/` — reserved empty until Rust compiler work  
- `examples/`, `docs/`, `playground/`, `scripts/`  

---

## 8. Package responsibilities (summary)

| Package | Responsibility |
|---|---|
| `shared` | Result, Diagnostic, Plugin, AppManifest types, IonicConfig, RequestContext types |
| `signals` | Reactive primitives (zero `@ionicfw` deps) |
| `compiler` | Parse → IR → optimize → emit → manifest |
| `runtime` | createApp, hydrate, renderToString/Stream, RuntimeAdapter |
| `router` | File-based routing |
| `server` | HTTP, middleware, RequestContext host |
| `database` | ORM facade + adapters |
| `auth` | Providers, session/JWT, RBAC |
| `deploy` | Deploy target adapters |
| `ai` | AiProvider + AI CLI command surface |
| `cli` | Orchestrator binary and command registry |
| `devtools` | Diagnostics overlay protocol |
| `ui` | Theme, motion helpers, a11y defaults |

Full matrix: [packages.md](./packages.md). Dependency rules: [dependency-graph.md](./dependency-graph.md).

---

## 9. Pipelines (summary)

**Build:** [build-pipeline.md](./build-pipeline.md)  
**Render:** [rendering-pipeline.md](./rendering-pipeline.md)  
**Compile:** [compiler-ir.md](./compiler-ir.md)  
**Runtime:** [runtime-lifecycle.md](./runtime-lifecycle.md)  
**CLI:** [cli-lifecycle.md](./cli-lifecycle.md)  

---

## 10. Plugin system (summary)

Hooks: `cli:before|after`, `build:before|after`, `server:middleware`, `auth:providers`, `deploy:targets`, `ai:providers`.  
Discovery: built-ins → `ionic.config.ts` → `package.json` `"ionicfw.plugins"`.  
Details: [plugin-system.md](./plugin-system.md).

---

## 11. Rust migration (summary)

1. Freeze IR v1 + JSON Schema under `schemas/ir/`  
2. TS remains reference implementation  
3. Rust crate optimizes/emits first; parse last  
4. `IONIC_COMPILER=ts|rust` selects stages  
5. Contract snapshot tests gate the cutover  
6. Apps never change  

Details: [compiler-ir.md](./compiler-ir.md).

---

## 12. Performance strategy (summary)

Cold start &lt;20ms (SLO), island split, DCE/tree-shake, streaming SSR, Signal-granular updates, HMR by module/island invalidation. Details: [performance.md](./performance.md).

---

## 13. Security strategy (summary)

Secrets in env only; httpOnly sessions + CSRF on mutating cookie routes; default security headers; parameterized ORM only; server/client graph split; AI scoped file allowlists. Details: [security.md](./security.md).

---

## 14. Testing strategy (summary)

Unit → contract (IR/manifest/plugins) → integration → E2E → perf benches. Details: [testing-strategy.md](./testing-strategy.md).

---

## 15. Explicit non-goals

- React / Preact / Vue compatibility as a first-class mode  
- Redux or Context-as-primary-state  
- Public bundler plugin API that leaks Vite/esbuild specifics (bundler is an implementation detail)  
- New npm packages solely for “cleaner folders” without a publish boundary need  
- Committing secrets, embedding server env into client bundles  

---

## 16. Change control

Breaking changes to `IonicIR.version`, `AppManifest.version`, plugin hook names, or dependency allowlist require a major version bump and an explicit architecture amendment in this file.
