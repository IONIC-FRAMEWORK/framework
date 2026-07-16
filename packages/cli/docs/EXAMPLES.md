# Examples — @ionicfw/cli

## Programmatic

```ts
import { runCli, createDefaultRegistry } from "@ionicfw/cli";

const result = await runCli({
  argv: ["create", "my-app", "--yes"],
  registry: createDefaultRegistry(),
});

process.exitCode = result.exitCode;
```

## Shell

```bash
ionic create shop --yes
cd shop
ionic doctor
ionic lint
ionic build   # reports compiler pending until Phase 3
```

## Custom command

```ts
import { createRegistry, runCli, type CommandDefinition } from "@ionicfw/cli";

const hello: CommandDefinition = {
  name: "doctor",
  description: "override example — use a unique name in real plugins",
  async run(ctx) {
    ctx.logger.info("ok");
    return { exitCode: 0, diagnostics: [] };
  },
};
```
