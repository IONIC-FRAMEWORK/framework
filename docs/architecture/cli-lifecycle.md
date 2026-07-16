# CLI lifecycle

How the `ionic` binary resolves and runs commands. Implementation is Phase 2; this document freezes behavior and extension points.

## Process flow

```text
process.argv
  → parse global flags (--help, --version, --cwd, IONIC_COMPILER, …)
  → resolve command from registry
  → load IonicConfig from cwd
  → discover plugins (built-ins → config → package.json)
  → plugin hook: cli:before
  → execute command handler
  → collect Diagnostics
  → plugin hook: cli:after
  → print messages (errors with hints + fix IDs)
  → process.exit(exitCode)
```

## Command registry

| Command | Responsibility | Primary packages |
|---|---|---|
| `create` | Scaffold application | cli |
| `dev` | Watch + HMR + local server | cli, compiler, server, runtime, devtools |
| `build` | Production compile | cli, compiler |
| `test` | Run project tests | cli (spawns vitest/playwright) |
| `lint` | Lint project | cli |
| `deploy` | Deploy adapters | cli, deploy |
| `doctor` | Environment diagnostics | cli, shared |
| `upgrade` | Upgrade `@ionicfw/*` | cli |
| `ai` | AI workflows | cli, ai |

CLI is an **orchestrator**. Business logic lives in the packages above; CLI must not grow a private parallel framework.

## `ionic doctor`

Checks (values of secrets are never printed):

- Node engine `>=20`
- pnpm / lockfile consistency when applicable
- `@ionicfw/*` dependency graph allowlist (workspace consumers)
- Presence of required env keys (boolean only)
- `.ionic/dist` / config sanity when present
- Optional: port conflicts, TypeScript version

Outputs `Diagnostic[]` with severity, hint, and fix IDs for auto-fix / `ionic ai fix`.

## `ionic create`

Scaffolds:

```text
my-app/
  app/index (page)
  public/
  package.json          # depends on @ionicfw/*
  ionic.config.ts       # optional stub or omitted for zero-config
  .env.example
  README
```

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success |
| 1 | Operational / user error (diagnostics include errors) |
| 2 | Unexpected internal failure |

Related: [plugin-system.md](./plugin-system.md), [build-pipeline.md](./build-pipeline.md), [MASTER.md](./MASTER.md).
