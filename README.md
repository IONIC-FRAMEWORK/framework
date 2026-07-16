# IONIC Framework

**The AI-first, zero-config, ultra-fast full-stack framework.**

> Status: **Phase 1 — Architecture** complete. **Architecture Locked** — see [docs/architecture/MASTER.md](docs/architecture/MASTER.md).

IONIC Framework (`@ionicfw/*`) is a TypeScript full-stack framework designed around zero configuration, fine-grained reactivity, a stable compiler IR (Rust-ready), and an AI-first developer experience.

## Core principles

- Zero configuration
- Maximum performance
- AI-first architecture
- Beginner friendly, production ready
- Small bundles, fast startup
- Excellent DX and strict TypeScript
- Fully open source, modular packages

## Packages

| Package | Role |
|---|---|
| `@ionicfw/shared` | Shared types, Result, diagnostics |
| `@ionicfw/cli` | Project tooling (`ionic create`, `dev`, `build`, …) |
| `@ionicfw/compiler` | Parse → IR → optimize → emit (Rust-ready) |
| `@ionicfw/runtime` | JSX runtime, hydration, SSR kernel |
| `@ionicfw/signals` | Lightweight reactive primitives |
| `@ionicfw/router` | File-based routing |
| `@ionicfw/server` | Built-in backend & route handlers |
| `@ionicfw/database` | Built-in ORM facade |
| `@ionicfw/auth` | Auth providers, sessions, roles |
| `@ionicfw/deploy` | One-command deployment |
| `@ionicfw/ai` | Pluggable AI providers |
| `@ionicfw/devtools` | Diagnostics & DX tooling |
| `@ionicfw/ui` | UI primitives, dark mode, a11y |

## Getting started

See the documentation: **[docs/README.md](docs/README.md)** · [Quick start](docs/getting-started/quick-start.md)

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm bench
pnpm verify:phase1
```

Benchmarks: [benchmarks/README.md](benchmarks/README.md) · `ionic benchmark`

See [docs/roadmap.md](docs/roadmap.md) for the gated 12-phase plan and [docs/architecture/MASTER.md](docs/architecture/MASTER.md) for the complete architecture lock.

## License

MIT