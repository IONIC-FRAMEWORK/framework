# Roadmap

Gated 12-phase plan. After each phase: **review → refactor → freeze → next**.

Canonical detail: [docs/roadmap.md](docs/roadmap.md) · Architecture lock: [docs/architecture/MASTER.md](docs/architecture/MASTER.md).

| Phase | Focus | Status |
|-------|-------|--------|
| 1 Architecture | Monorepo, contracts, IR, docs | **Complete** |
| 1b Architecture design | MASTER + topic docs | **Complete** |
| 2 CLI | create, doctor, build (route manifest), **dev SSR**, benchmark | **In progress** (dev works) |
| 3 Compiler | Parse → IR → optimize → emit → AppManifest | **Scaffold complete** |
| 4 Runtime | JSX, mount, hydrate, serializers | **Complete** |
| 5 Signals | signal / computed / effect | **Complete** |
| 6 Router | File-based routing | **Complete** |
| 7 Server | Streaming SSR + HTTP `createServer` / app handler | **Partial** (SSR + HTTP done; RequestContext pending) |
| 8 Database | ORM facade + adapters | **Scaffold complete** |
| 9 Auth | Providers, sessions, RBAC | **Scaffold complete** |
| 10 Deploy | `ionic deploy` adapters | **Scaffold complete** |
| 11 AI | Providers + CLI contracts | **Scaffold complete** |
| 12 Docs | Docs site, search, playground | **Structure complete** (site pending) |

## Near-term priorities

1. Phase 3 compiler (client/SSR emit for production `ionic build`)
2. `RequestContext` + static `public/` serving
3. First npm publish of implemented packages (see [VERSIONING.md](VERSIONING.md))

## Out of scope for 0.1.x

- Claiming production readiness for apps end-to-end
- Fake cross-framework marketing benchmarks
- Vendor-locked AI or auth SDKs in core
