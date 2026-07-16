# IONIC Framework

**The AI-first, zero-config, ultra-fast full-stack framework.**

> **Status:** Pre-1.0 source release (`0.1.0`). Architecture locked — [docs/architecture/MASTER.md](docs/architecture/MASTER.md).  
> **Not on npm yet.** Clone this repo; use pnpm workspaces. See [VERSIONING.md](VERSIONING.md).

IONIC Framework (`@ionicfw/*`) is a TypeScript full-stack framework designed around zero configuration, fine-grained reactivity, a stable compiler IR (Rust-ready), and an AI-first developer experience.

## Core principles

- Zero configuration
- Maximum performance
- AI-first architecture
- Beginner friendly; **designed for production** (end-to-end app loop still shipping — see [ROADMAP.md](ROADMAP.md))
- Small bundles, fast startup
- Excellent DX and strict TypeScript
- Fully open source, modular packages

## Packages

| Package | Role | Maturity |
|---|---|---|
| `@ionicfw/shared` | Shared types, Result, diagnostics | Core |
| `@ionicfw/cli` | Project tooling (`ionic create`, `dev`, `build`, …) | Partial |
| `@ionicfw/compiler` | Parse → IR → optimize → emit (Rust-ready) | Scaffold |
| `@ionicfw/runtime` | JSX runtime, hydration, SSR serializers | Core |
| `@ionicfw/signals` | Lightweight reactive primitives | Core |
| `@ionicfw/router` | File-based routing | Core |
| `@ionicfw/server` | Streaming SSR (+ HTTP listener pending) | Partial |
| `@ionicfw/database` | Built-in ORM facade | Scaffold |
| `@ionicfw/auth` | Auth providers, sessions, roles | Scaffold |
| `@ionicfw/deploy` | One-command deployment | Scaffold |
| `@ionicfw/ai` | Pluggable AI providers | Scaffold |
| `@ionicfw/devtools` | Diagnostics & DX tooling | Scaffold |
| `@ionicfw/ui` | UI primitives, dark mode, a11y | Scaffold |

## Getting started

Docs: **[docs/README.md](docs/README.md)** · [Quick start](docs/getting-started/quick-start.md) · [Contributing](CONTRIBUTING.md)

```bash
pnpm install
pnpm build
pnpm test
pnpm bench
pnpm verify:phase1
pnpm ionic --help
```

## Community

- [CONTRIBUTING.md](CONTRIBUTING.md) · [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- [ROADMAP.md](ROADMAP.md) · [CHANGELOG.md](CHANGELOG.md)
- [SECURITY.md](SECURITY.md)

## License

[MIT](LICENSE)
