# Create a project

## Via CLI

```bash
ionic create my-app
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
