# AI-first

AI is a **first-class package** (`@ionicfw/ai`), not a bolted-on chatbot.

## Design

- Provider interface: OpenAI, Anthropic, Google, local
- No vendor SDK hardcoded in core — inject via `defineAiProvider`
- CLI contracts: `ionic ai generate|explain|fix|optimize|test`
- File allowlists for assistant safety

```ts
import { createAi, defineAiProvider } from "@ionicfw/ai";

const ai = createAi({
  provider: defineAiProvider({
    name: "local",
    async generate({ prompt }) {
      return { text: prompt, provider: "local", model: "mock" };
    },
  }),
});
```

> Scaffold: built-in stubs throw until real SDKs wire in Phase 11.

## Next

→ [AI guide](../guides/ai.md) · [architecture/ai-providers.md](../architecture/ai-providers.md)
