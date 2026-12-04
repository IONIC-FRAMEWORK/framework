# Feature status

Legend: **Implemented** = covered by automated tests · **Experimental** = runs, API may change, thin coverage · **Planned** = not built (throws or absent). Nothing here is claimed production-ready; the project is pre-1.0.

| Area | Feature | Status | Evidence |
|---|---|---|---|
| CLI | `create`, `build`, `dev` (SSR, no HMR), `doctor`, `deploy` | Implemented | `packages/cli` tests, `tests/e2e` |
| CLI | HMR / file watching | Planned | |
| Routing | static/dynamic/catch-all routes, groups, layouts | Implemented | router tests, e2e |
| Routing | client-side navigation in browser | Experimental | router tests (memory history) |
| Server | SSR pages, API `route.ts`, static `public/`, 404/405/500 | Implemented | e2e |
| Server | streaming SSR | Experimental | server tests |
| Server | CSRF origin check, 1 MiB body limit (413), security headers, no error leakage | Implemented | server security tests, e2e |
| Server | middleware / RequestContext, cookies, rate limiting | Planned | |
| Client | hydration of server HTML | Experimental | markers emitted; client entry only logs payload |
| Reactivity | signal/computed/effect/batch | Implemented | signals tests, benchmarks |
| Compiler | esbuild production build, code splitting | Implemented | e2e |
| Compiler | IR → optimize → emit pipeline | Planned (scaffold) | |
| Database | SQLite via `node:sqlite` (Node ≥ 22.13), typed ORM facade, serialized transactions | Implemented | database tests, e2e |
| Database | migrations, where-operators (`>`, `IN`, `LIKE`), relations | Planned | |
| Database | Postgres, MySQL, MongoDB | Planned | throw `NOT_IMPLEMENTED` |
| Auth | HS256 JWT, scrypt hashing | Implemented | auth tests |
| Auth | login/session engine, OAuth, RBAC middleware | Planned (scaffold) | |
| AI | Anthropic, OpenAI-compatible, local providers + streaming | Implemented | mocked-HTTP tests (no live API calls in CI) |
| AI | tool calling, Google provider, assistant commands | Planned | |
| Deploy | Docker, systemd generators | Implemented | deploy tests |
| Deploy | Railway, Coolify, Cloudflare, Vercel, Netlify | Planned | |
| Devtools | diagnostics collector | Implemented | devtools tests |
| Devtools | browser overlay | Planned | |
| UI | theme helpers, animate | Implemented | ui tests |
| UI | component library | Planned | |
