# Roadmap

Gated 12-phase plan. After each phase: **review → refactor → freeze → next**.

Root summary: [ROADMAP.md](../ROADMAP.md). Complete architecture (design lock): [architecture/MASTER.md](./architecture/MASTER.md).

| Phase | Focus | Status |
|---|---|---|
| 1 Architecture | Monorepo, contracts, IR, docs | **Complete** |
| 1b Complete architecture design | MASTER + topic architecture docs | **Complete** |
| 2 CLI | `create`, `doctor`, `build` (route manifest), **`dev` SSR**, `benchmark` | **In progress** (dev works) |
| 3 Compiler | Parse → IR → optimize → emit → manifest | **Scaffold complete** |
| 4 Runtime | JSX runtime, hydration, SSR serializers | **Complete** (package) |
| 5 Signals | `signal` / `computed` / `effect` | **Complete** |
| 6 Router | File-based `app/` routing | **Complete** (package) |
| 7 Server | Streaming SSR; HTTP `createServer` + app handler; RequestContext | **Partial** (SSR + HTTP done) |
| 8 Database | ORM facade + adapters | **Scaffold complete** (engine pending) |
| 9 Authentication | Providers, JWT/sessions, RBAC | **Scaffold complete** (providers/engine pending) |
| 10 Deployment | `ionic deploy` adapters | **Scaffold complete** |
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

Finish **Phase 2 — CLI** review/freeze, then implement **Phase 3 — Compiler** (unblocks real `ionic build` / `ionic dev`).
