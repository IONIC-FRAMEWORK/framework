# @ionicfw/cli

> **Not published to npm yet.** Install from this monorepo via `workspace:*` until the first release.

IONIC Framework command-line orchestrator.

## Status

Phase 2 — implemented (modular command registry). Commands that need compiler/server/deploy call out deferred capabilities with structured diagnostics.

## Install

```bash
pnpm add -D @ionicfw/cli
```

## Usage

```bash
ionic --help
ionic create my-app
ionic doctor
ionic build
ionic dev
```

## Commands

| Command | Behavior |
|---|---|
| `create` | Scaffold an application |
| `doctor` | Environment / project diagnostics |
| `dev` | Dev server (awaits compiler + server) |
| `build` | Production build (awaits compiler) |
| `test` | Runs project test script / vitest |
| `lint` | Runs project lint script / eslint |
| `deploy` | Deploy target selection (awaits adapters) |
| `install` | Install dependencies via pnpm/npm/yarn |
| `upgrade` | Reports `@ionicfw/*` upgrade status |
| `benchmark` | Run monorepo performance harness (`benchmarks/run.mjs`) |

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [API Reference](./docs/API.md)
- [Examples](./docs/EXAMPLES.md)
- [Best Practices](./docs/BEST_PRACTICES.md)
