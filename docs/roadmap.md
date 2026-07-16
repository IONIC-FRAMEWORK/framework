# Roadmap

Gated 12-phase plan. After each phase: **review → refactor → freeze → next**.

Complete architecture (design lock): [architecture/MASTER.md](./architecture/MASTER.md).

| Phase | Focus | Status |
|---|---|---|
| 1 Architecture | Monorepo, contracts, IR, docs | **Complete** |
| 1b Complete architecture design | MASTER + topic architecture docs | **Complete** |
| 2 CLI | `create`, `dev`, `build`, `doctor`, … | Pending |
| 3 Compiler | Parse → IR → optimize → emit → manifest | Pending |
| 4 Runtime | JSX runtime, hydration, SSR | **Complete** (package) |
| 5 Signals | `signal` / `computed` / `effect` | **Complete** (needed by runtime) |
| 6 Router | File-based `app/` routing | **Complete** (package; no SSR yet) |
| 7 Server | Handlers, middleware, HTTP, RequestContext, **SSR** | **SSR complete** (HTTP listener pending) |
| 8 Database | ORM facade + adapters | **Scaffold complete** (engine pending) |
| 9 Authentication | Providers, JWT/sessions, RBAC | **Scaffold complete** (providers/engine pending) |
| 10 Deployment | `ionic deploy` adapters | Pending |
| 11 AI | Providers + `ionic ai *` | **Scaffold complete** (SDKs / CLI wire pending) |
| 12 Documentation | Site + playground polish | **Docs structure complete** (site pending) |

## Phase 1 exit criteria

- [x] Packages typecheck/build  
- [x] Dependency graph documented and honored  
- [x] Compiler IR frozen (`version: 1`)  
- [x] Every package has README + Architecture + API + Examples + Best Practices  
- [x] Framework architecture docs published  

## Architecture lock (1b) exit criteria

- [x] [MASTER.md](./architecture/MASTER.md) covers all required design sections  
- [x] Topic docs: folder, deps, data flow, pipelines, CLI/runtime lifecycle, plugins, security, testing  
- [x] Spec snapshot under `docs/superpowers/specs/`  
- [x] Self-review for contradictions / TBDs  

## Next

**Phase 2 — CLI** is in progress (`@ionicfw/cli` commands land). Continue with Phase 3 (compiler) after CLI review.
