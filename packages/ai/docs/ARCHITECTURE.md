# Architecture — @ionicfw/ai

## Responsibility

AI-first integration: provider abstraction, streaming, tools, context, prompt templates, developer assistant, and CLI command contracts.

## Phase gate

**Scaffold complete** — provider SDKs and CLI wire pending (Phase 11).

## Layers

```text
App / CLI
   │
   ▼
 createAi() / ai     ← generate, chat, complete, analyze, stream
   │
 AiProvider           ← openai | anthropic | google | local (stubs)
   │
 defineAiProvider()   ← plugins / apps inject real backends
```

## Rules

- Depend only on `@ionicfw/shared`.
- Never hardcode vendor HTTP clients in this package.
- Secrets via env names (`OPENAI_API_KEY`, …) — never commit keys.
- Assistant file access honor `fileAllowlist` ([security.md](../../../docs/architecture/security.md)).

Related: [ai-providers.md](../../../docs/architecture/ai-providers.md), [plugin-system.md](../../../docs/architecture/plugin-system.md).
