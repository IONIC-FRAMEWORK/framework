# Create a project

## Via CLI

Until `@ionicfw/cli` is published to npm, use one of:

```bash
# from framework root (always works)
pnpm ionic create my-app

# or put `ionic` on PATH once:
cd packages/cli && npm link
ionic create my-app
```

Then:

```bash
cd my-app
ionic doctor
ionic dev
```

Commands: [CLI guide](../guides/cli.md) · [CLI API](../api/cli.md)

## Via example

```bash
cp -r examples/hello-world ../my-app
cd ../my-app
pnpm install
```

## Environment

Copy `.env.example` when present. Never commit secrets. Auth/AI keys use env names documented in package guides.

## Next

→ [Getting started](../getting-started/index.md) · [Zero config](../concepts/zero-config.md)
