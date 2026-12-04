# Starter issues (drafts)

These are ready to paste into GitHub Issues. Create labels `good first issue` and `help wanted` first. Each is small, scoped, and verifiable with the existing test setup.

| # | Title | Labels | Scope |
|---|---|---|---|
| 1 | Add `HEAD`/`OPTIONS` handling to API routes (`Allow` header, auto-OPTIONS) | help wanted | `packages/server/src/http/app-handler.ts` + e2e test |
| 2 | Add a request body size limit to `createServer` (413 on overflow) | help wanted | `packages/server/src/http/index.ts` |
| 3 | Support `where` operators (`gt`, `lt`, `in`, `like`) in `@ionicfw/database` | help wanted | `packages/database/src/client.ts` + tests |
| 4 | Add `ionic create --template` with an API-only template | good first issue | `packages/cli/src/commands/create.ts` |
| 5 | Document every `ionic` command's flags in `docs/guides/cli.md` | good first issue | docs only |
| 6 | Add `Cache-Control`/`ETag` support for static files | help wanted | `resolveStaticFile`/`serveStatic` |
| 7 | Add a Cloudflare Workers adapter design doc (RFC) | help wanted | `docs/architecture/` |
| 8 | Escape/validate attribute *names* in the SSR renderer (defense in depth) | help wanted | `packages/server/src/ssr/renderer.ts` + test |
| 9 | Add `ionic dev` file-watch restart (no HMR needed) | help wanted | `packages/cli/src/commands/dev.ts` |
| 10 | Add examples: todo app using `@ionicfw/database` | good first issue | `examples/` |
| 11 | Add tool-calling mapping to the Anthropic provider | help wanted | `packages/ai/src/providers/anthropic.ts` |
| 12 | Add a Postgres adapter using `pg` behind an optional peer dependency | help wanted | `packages/database/src/adapters/postgres.ts` |

Maintainers: label only issues you will actually review promptly.
