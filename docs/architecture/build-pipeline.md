# Build pipeline

How applications are compiled and what artifacts are produced. Distinct from the **framework monorepo** Turborepo build (`pnpm build`).

## Application build (`ionic build`)

```text
ionic build
  → load IonicConfig (defaults if no ionic.config.ts)
  → plugin hook: build:before
  → discover entrypoints under app/
  → compiler.compile({ mode: "production", optimizations: defaults })
  → write .ionic/dist/
       client/   ssr/   assets/   app.manifest.json
  → plugin hook: build:after
  → print Diagnostics
  → exit 0 on success; non-zero if any error-severity diagnostic
```

### Artifact layout

```text
.ionic/dist/
├── client/                 # browser ESM (entry + islands + shared)
├── ssr/                    # server render modules
├── assets/                 # hashed css/fonts/images emitted by build
└── app.manifest.json       # AppManifest v1
```

### Optimization defaults (production)

| Flag | Default |
|---|---|
| `treeShake` | true |
| `deadCodeElimination` | true |
| `staticOptimization` | true |
| `partialHydration` | true |
| `minify` | true |

Development mode sets `minify: false` and favors incremental rebuild speed.

## Development build (`ionic dev`)

```text
ionic dev
  → start HTTP server (via @ionicfw/server)
  → watch app/ + config
  → incremental compile of changed modules
  → HMR over WebSocket:
       invalidate module graph nodes
       rehydrate affected islands only when possible
  → overlay Diagnostics via @ionicfw/devtools when enabled
```

HMR design rule: prefer **island / module invalidation** over full page reload. Full reload is the fallback when the manifest route table changes.

## Framework monorepo build

```text
pnpm build
  → turbo run build
  → each package tsc → packages/*/dist
```

Application builds never consume TypeScript source from framework packages in production; they resolve published (or workspace) `dist` entrypoints.

## Plugin integration

- `build:before` — mutate config, inject virtual modules, register extra entrypoints  
- `build:after` — upload artifacts, generate reports, notify deploy hooks  

See [plugin-system.md](./plugin-system.md).

## Compiler stage selection

```text
IONIC_COMPILER=ts     # default — TypeScript reference pipeline
IONIC_COMPILER=rust   # future — Rust optimize/emit stages
```

CLI wires the same `createCompilerPipeline` contract regardless of backend.

Related: [compiler-ir.md](./compiler-ir.md), [data-flow.md](./data-flow.md), [cli-lifecycle.md](./cli-lifecycle.md).
