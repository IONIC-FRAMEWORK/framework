# Architecture — @ionicfw/cli

## Responsibility

Developer-facing orchestrator for IONIC Framework. The CLI does **not** reimplement compiler, runtime, or deploy logic — it parses argv, loads config, runs plugin hooks, dispatches commands, and prints diagnostics.

## Layout

```text
src/
  bin/ionic.ts           # process entry
  core/                  # argv, config, registry, runner, plugins, errors
  commands/              # create, dev, build, test, lint, doctor, deploy, upgrade
  logging/               # Logger
  prompts/               # confirm / text / select (readline)
  diagnostics/           # Diagnostic printer
```

## Lifecycle

Matches [docs/architecture/cli-lifecycle.md](../../../docs/architecture/cli-lifecycle.md):

`argv → config → plugins → command → diagnostics → exitCode`

## Extensibility

- Register additional `CommandDefinition`s via `createRegistry` / `CommandRegistry`
- `PluginHost` emits `cli:before` / `cli:after` / `build:*` hooks
- Commands accept `CliContext` with logger, flags, config, and `addDiagnostic`

## Dependencies

Phase 2: `@ionicfw/shared` only. Other workspace packages are linked when their phases land.
