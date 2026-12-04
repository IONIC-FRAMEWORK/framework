# Roadmap

Gated 12-phase plan. After each phase: **review → refactor → freeze → next**.

Canonical detail: [docs/roadmap.md](docs/roadmap.md) · Architecture lock: [docs/architecture/MASTER.md](docs/architecture/MASTER.md).

| Phase | Focus | Status |
|-------|-------|--------|
| 1 Architecture | Monorepo, contracts, IR, docs | **Complete** |
| 1b Architecture design | MASTER + topic docs | **Complete** |
| 2 CLI | create, doctor, build, dev (SSR), deploy | **Working** (no HMR) |
| 3 Compiler | esbuild production build (done); IR pipeline | **Partial** |
| 4 Runtime | JSX, mount, hydrate, serializers | **Complete** |
| 5 Signals | signal / computed / effect | **Complete** |
| 6 Router | File-based routing | **Complete** |
| 7 Server | SSR + HTTP + pages/API/static | **Working** (middleware pending) |
| 8 Database | SQLite + ORM facade (done); other drivers | **Partial** |
| 9 Auth | JWT + hashing (done); login/session/OAuth | **Partial** |
| 10 Deploy | Docker + systemd (done); hosted targets | **Partial** |
| 11 AI | Anthropic/OpenAI-compatible/local (done); tools | **Partial** |
| 12 Docs | Docs site, search, playground | **Structure complete** (site pending) |

## Near-term priorities

1. First npm publish of working packages (maintainer approval required)
2. Client hydration + dev HMR
3. Request middleware / RequestContext, cookies, sessions
4. Postgres driver; auth login/session engine
5. Compiler IR pipeline (JSX transform, route-level code splitting)

See [docs/STATUS.md](docs/STATUS.md) for per-feature status.

## Out of scope for 0.1.x

- Claiming production readiness for apps end-to-end
- Fake cross-framework marketing benchmarks
- Vendor-locked AI or auth SDKs in core
