# IONIC Framework

**A TypeScript full-stack framework: file-based routing, server-side rendering, fine-grained signals, and a pluggable AI layer.**

> **Independent project.** IONIC Framework (`@ionicfw/*`) is **not affiliated with, endorsed by, or related to the Ionic mobile/UI framework** from Ionic / Drifty Co. (`@ionic/*`). The names are similar; the projects are unrelated.

> **Status: pre-1.0 (`0.1.x`), experimental.** The server-rendered workflow below works and is tested end to end. Several packages are still scaffolds — see the [feature status matrix](docs/STATUS.md) before relying on anything. **Not yet published to npm.**

## What works today

- `ionic create` → `ionic dev` / `ionic build` → `node .ionic/dist/server.mjs` for a server-rendered app
- File routes (`app/notes/[id].ts`), `layout.ts` wrappers, `route.ts` JSON API handlers, `public/` static files
- Signals (`signal` / `computed` / `effect`), JSX-style `h()` runtime, streaming-capable SSR
- SQLite database access (parameterized ORM facade, transactions) on Node's built-in `node:sqlite`
- JWT (HS256) + scrypt password hashing primitives
- AI client with real Anthropic, OpenAI-compatible and local (Ollama-style) providers
- `ionic deploy --target docker|vps` generates a Dockerfile / systemd unit
- Built-in XSS, CSRF, body-size and path-traversal protections ([SECURITY.md](SECURITY.md)); strict TypeScript, ESLint, 178 tests, CI on Linux + Windows

**Not done:** client-side hydration/HMR (experimental stub), compiler IR pipeline (scaffold), Postgres/MySQL/Mongo drivers, auth login/session engine and OAuth, hosted-platform deploy adapters, UI component library. Details in [docs/STATUS.md](docs/STATUS.md).

## Quick start (from a clone)

Requires Node ≥ 22.13 and pnpm 9.

```bash
git clone https://github.com/IONIC-FRAMEWORK/framework.git
cd framework
pnpm install && pnpm build

# run the example app
cd examples/hello-world
pnpm build && pnpm start          # http://localhost:3000
curl localhost:3000/api/notes
```

Create your own app (outside the repo): `node framework/packages/cli/dist/bin/ionic.js create my-app`.

A page is just a module:

```ts
// app/notes/[id].ts
import { h } from "@ionicfw/runtime";
export const title = "Note";
export default function Note({ params }: { params: Record<string, string | string[]> }) {
  return h("main", null, h("h1", null, `Note ${params.id}`));
}
```

```ts
// app/api/notes/route.ts → /api/notes
export function GET() { return [{ id: 1 }]; }                       // JSON
export async function POST({ request }: { request: Request }) {     // or return a Response
  return new Response("created", { status: 201 });
}
```

## Packages

| Package | Purpose | Maturity |
|---|---|---|
| `@ionicfw/signals` | Reactive primitives | Implemented |
| `@ionicfw/runtime` | `h()`/JSX runtime, DOM mount, SSR string render | Implemented |
| `@ionicfw/router` | File-based route matching + navigation | Implemented |
| `@ionicfw/server` | HTTP server, SSR, app handler (pages, API, static) | Implemented (no RequestContext/middleware yet) |
| `@ionicfw/cli` | `create`, `dev`, `build`, `deploy`, `doctor` | Implemented (no HMR) |
| `@ionicfw/compiler` | Production build via esbuild; IR pipeline is a scaffold | Partial |
| `@ionicfw/database` | SQLite + ORM facade | Partial (SQLite only) |
| `@ionicfw/auth` | JWT, password hashing; login engine scaffold | Partial |
| `@ionicfw/ai` | Anthropic / OpenAI-compatible / local providers | Partial (no tool-calling) |
| `@ionicfw/deploy` | Docker + systemd generators | Partial |
| `@ionicfw/devtools` | Diagnostics collector (no overlay) | Partial |
| `@ionicfw/ui` | Theme + animation helpers (no components) | Partial |
| `@ionicfw/shared` | Result, diagnostics, errors | Implemented |

## Development

```bash
pnpm ci            # build, typecheck, lint, unit + e2e tests, architecture check
pnpm bench         # reproducible benchmarks (see benchmarks/README.md)
pnpm changeset     # describe a change for release notes
```

## Community

[CONTRIBUTING](CONTRIBUTING.md) · [CODE_OF_CONDUCT](CODE_OF_CONDUCT.md) · [GOVERNANCE](GOVERNANCE.md) · [ROADMAP](ROADMAP.md) · [SECURITY](SECURITY.md) · [CHANGELOG](CHANGELOG.md)

Good first issues: see [docs/oss/good-first-issues.md](docs/oss/good-first-issues.md).

## License

[MIT](LICENSE)
