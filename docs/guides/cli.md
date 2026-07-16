# Guide: CLI

The `@ionicfw/cli` package exposes the `ionic` binary for app lifecycle commands.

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
