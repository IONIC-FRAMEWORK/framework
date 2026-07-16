# Guide: CLI

The `@ionicfw/cli` package exposes the `ionic` binary for app lifecycle commands.

## Install the binary (monorepo)

`@ionicfw/cli` is not on npm yet, so bare `ionic` only works after a local/global link.

**From this repo (no global install):**

```bash
pnpm ionic create my-app
```

**Put `ionic` on PATH (Windows):**

```bash
pnpm --filter @ionicfw/cli build
cd packages/cli
npm link
```

Or use pnpm globals: run `pnpm setup`, restart the terminal, then `cd packages/cli && pnpm link --global`.

## Common commands

```bash
ionic create my-app
ionic doctor
ionic dev
ionic build
ionic test
ionic lint
ionic deploy
ionic upgrade
ionic benchmark
```

## Architecture

Commands register through a modular registry (argv → config → runner). See [architecture/cli-lifecycle.md](../architecture/cli-lifecycle.md).

## Best practices

- Run `ionic doctor` after create
- Prefer workspace filters when hacking on the monorepo
- Treat `build`/`dev` “awaiting phase” diagnostics as expected until compiler wiring lands

Deep dive: [`packages/cli/docs`](../../packages/cli/docs/API.md)

## Next

→ [API: CLI](../api/cli.md) · [Installation](../installation/create-project.md)
