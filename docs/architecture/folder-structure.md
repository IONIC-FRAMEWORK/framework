# Folder structure

Canonical tree for the IONIC Framework monorepo and for applications built with it. See [MASTER.md](./MASTER.md) for the architecture lock.

## Framework repository

```text
ionicfw/                             # workspace root
├── packages/
│   ├── shared/                      # Result, Diagnostic, Plugin, AppManifest, IonicConfig, RequestContext types
│   ├── signals/                     # reactive core — zero @ionicfw deps
│   ├── compiler/
│   │   └── src/
│   │       ├── parse/               # TS/TSX → raw IR
│   │       ├── ir/                  # types, validators, version
│   │       ├── optimize/            # DCE, tree-shake, static, islands
│   │       ├── emit/                # ssr | client | island | static
│   │       ├── serialize/           # IR ↔ JSON
│   │       └── manifest/            # IR → AppManifest
│   ├── runtime/                     # createApp, hydrate, SSR, RuntimeAdapter
│   ├── router/                      # file-based routes
│   ├── server/                      # HTTP, middleware, RequestContext host
│   ├── database/                    # ORM facade + adapters
│   ├── auth/                        # providers, session/JWT, RBAC
│   ├── deploy/                      # deploy target adapters
│   ├── ai/                          # AiProvider + AI command surface
│   ├── cli/                         # ionic binary + command registry
│   ├── devtools/                    # diagnostics overlay protocol
│   └── ui/                          # theme, motion, a11y helpers
├── schemas/
│   └── ir/                          # IonicIR JSON Schema v1 (Rust contract)
├── crates/                          # reserved — empty until Rust compiler work
│   └── README.md                    # points to compiler-ir.md migration plan
├── examples/
│   └── hello-world/                 # app shell filled in later phases
├── docs/
│   ├── architecture/                # this design set (MASTER.md is canonical)
│   ├── roadmap.md
│   └── getting-started.md
├── playground/                      # interactive playground (Phase 12)
├── scripts/
│   └── verify-phase1.mjs            # dep graph + docs gate (extend over time)
├── package.json
├── pnpm-workspace.yaml
├── turbo.json
├── tsconfig.base.json
├── LICENSE
└── README.md
```

## Rationale

| Path | Why it exists |
|---|---|
| `packages/*` | Publish boundaries and dependency isolation |
| `compiler/src/{parse,…}` | Internal modules for Rust swap without new npm packages |
| `schemas/ir/` | Language-agnostic IR contract for Rust / CI |
| `crates/` | Reserve space so Rust migration does not reshuffle the monorepo |
| `scripts/` | Automate architecture gates (deps, docs) |
| `examples/` | Living contracts for integration and E2E |

## Application project layout

```text
my-app/
├── app/                     # file-based routes + HTTP handlers
│   ├── index.tsx            # → /
│   ├── about.tsx            # → /about
│   └── dashboard/
│       └── users.tsx        # → /dashboard/users
├── public/                  # static assets
├── ionic.config.ts          # optional overrides
├── .env                     # secrets — never committed
├── .env.example             # documented keys only
├── .ionic/
│   └── dist/                # build output (gitignored)
│       ├── client/
│       ├── ssr/
│       ├── assets/
│       └── app.manifest.json
└── package.json
```

## Conventions

- Default app root: `app/` (override via `IonicConfig.appDir` only when necessary).
- Build artifacts always land under `.ionic/dist/` so tools share one output root.
- Framework packages expose only `src/index.ts` public surfaces; apps never deep-import internals.

Related: [conventions.md](./conventions.md), [packages.md](./packages.md).
