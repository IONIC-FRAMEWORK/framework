# @ionicfw/ai

> **Not published to npm yet.** Install from this monorepo via `workspace:*` until the first release.

Universal, provider-agnostic AI integration layer for IONIC Framework.

> **Status:** Phase 11 **scaffold**. No vendor SDKs. Stub providers throw `IONIC_AI_NOT_IMPLEMENTED`. Inject real providers via `defineAiProvider` / `createAi({ provider })`.

## Install

```bash
pnpm add @ionicfw/ai
```

## Future API

```ts
import { ai, createAi, defineAiProvider } from "@ionicfw/ai";

const result = await ai.generate({
  prompt: "Create dashboard component",
});

await ai.chat({ messages: [{ role: "user", content: "Hello" }] });
await ai.complete({ prompt: "…" });
await ai.analyze({ input: "…" });
```

## Providers

| Name | Stub |
|------|------|
| `openai` | yes |
| `anthropic` | yes |
| `google` (Gemini) | yes |
| `local` | yes |

No provider is hardcoded as a live HTTP client. Swap implementations without changing core.

## CLI contracts (for `@ionicfw/cli` later)

```bash
ionic ai generate
ionic ai explain
ionic ai fix
ionic ai optimize
ionic ai test
```

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [API](./docs/API.md)
- [Examples](./docs/EXAMPLES.md)
- [Best practices](./docs/BEST_PRACTICES.md)
