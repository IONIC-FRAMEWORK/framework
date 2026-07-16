# Dependency graph

Canonical allowed dependency edges for `@ionicfw/*`. Enforced by design and by [`scripts/verify-phase1.mjs`](../../scripts/verify-phase1.mjs) (extend the allowlist when packages gain declared deps).

## Graph

```mermaid
flowchart TB
  shared[shared]
  signals[signals]
  compiler[compiler]
  runtime[runtime]
  router[router]
  server[server]
  database[database]
  auth[auth]
  deploy[deploy]
  ai[ai]
  cli[cli]
  devtools[devtools]
  ui[ui]

  compiler --> shared
  runtime --> signals
  runtime --> shared
  router --> runtime
  router --> shared
  server --> router
  server --> runtime
  server --> shared
  auth --> server
  auth --> shared
  database --> shared
  deploy --> shared
  ai --> shared
  cli --> shared
  ui --> signals
  ui --> runtime
  ui --> shared
  devtools --> runtime
  devtools --> shared
```

> Phase 2 note: `cli` currently depends only on `shared`. Edges to `compiler`, `runtime`, `deploy`, and `ai` are added when those packages are consumed by commands.

## Allowlist

| Package | May depend on |
|---|---|
| `shared` | — |
| `signals` | — |
| `compiler` | `shared` |
| `runtime` | `signals`, `shared` |
| `router` | `runtime`, `shared` |
| `server` | `router`, `runtime`, `shared` |
| `database` | `shared` |
| `auth` | `server`, `shared` |
| `deploy` | `shared` |
| `ai` | `shared` |
| `cli` | `shared` (add `compiler`, `runtime`, `deploy`, `ai` when those packages are consumed) |
| `devtools` | `runtime`, `shared` |
| `ui` | `signals`, `runtime`, `shared` |

`auth` depends on `server` for middleware integration types and handler wiring — not for HTTP listening.

## Hard boundaries

1. **No cycles** between packages.
2. **`compiler` never imports `runtime`** (and the reverse). Bridge = emitted code + `AppManifest`.
3. **`signals` and `shared` have zero `@ionicfw/*` dependencies.**
4. **Applications** import published entrypoints (`@ionicfw/runtime`, etc.) only — never `packages/*/src/**` internals.
5. **Server-only modules** must not appear in client emit graphs (compiler responsibility; see [security.md](./security.md)).

## Extension rule

Adding a new `@ionicfw/*` dependency requires:

1. Update this allowlist and [packages.md](./packages.md)
2. Update `scripts/verify-phase1.mjs`
3. Justify in an architecture amendment to [MASTER.md](./MASTER.md) if it changes a hard boundary

Related: [MASTER.md](./MASTER.md), [packages.md](./packages.md).
