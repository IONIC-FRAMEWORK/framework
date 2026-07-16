# API: CLI

Package: `@ionicfw/cli` · Deep docs: [packages/cli/docs/API.md](../../packages/cli/docs/API.md)

## Binary

`ionic` → commands: `create`, `dev`, `build`, `test`, `lint`, `doctor`, `deploy`, `upgrade`, `help`.

## Programmatic

Command registry and runner live under `packages/cli/src/core/`. Prefer the binary for apps.

## Status

Doctor/create work; build/dev may emit “awaiting later phase” until compiler integration completes.
