# Guide: AI

`@ionicfw/ai` provides a provider-agnostic client. Built-in stubs throw; inject real backends.

```ts
import { ai, createAi, createAssistant, defineAiProvider } from "@ionicfw/ai";

const client = createAi({
  provider: defineAiProvider({
    name: "local",
    async generate({ prompt, model }) {
      return { text: prompt, provider: "local", model: model ?? "local" };
    },
  }),
});

await client.generate({ prompt: "Create dashboard component" });
const assistant = createAssistant(client);
await assistant.explain("export const x = 1");
```

## CLI contracts (for future `ionic ai`)

`generate` · `explain` · `fix` · `optimize` · `test` — see `AI_CLI_COMMANDS` in the package.

## Best practices

- Never hardcode vendor SDKs in apps
- Secrets via env names (`OPENAI_API_KEY`, …)
- Honor `fileAllowlist` for assistant file access

## Next

→ [API: AI](../api/ai.md)
