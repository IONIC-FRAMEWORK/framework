# AI provider architecture

AI is a first-class package (`@ionicfw/ai`) with a **provider plugin interface** integrated into the framework [plugin system](./plugin-system.md) via the `ai:providers` hook. Swapping OpenAI, Anthropic, Google Gemini, or local models must not require framework core changes.

Canonical architecture: [MASTER.md](./MASTER.md).

## Contract

```ts
interface AiProvider {
  name: "openai" | "anthropic" | "google" | "local"
  generate(options: AiGenerateOptions): Promise<AiGenerateResult>
}
```

`createAiClient({ provider })` and `defineAiProvider(...)` are the stable factory APIs. Providers register through `IonicPlugin` / `ai:providers`.

## Planned CLI commands (Phase 11)

- `ionic ai generate component`
- `ionic ai create dashboard`
- `ionic ai explain code`
- `ionic ai optimize` / `fix` / `refactor`
- `ionic ai generate tests`
- `ionic ai improve seo`
- `ionic ai translate`
- `ionic ai document`

## Rules

- Providers live behind `@ionicfw/ai` — CLI orchestrates, providers generate  
- Secrets via env (e.g. `OPENAI_API_KEY`) — never commit keys  
- Diagnostics from `@ionicfw/shared` feed into `ai fix` flows  
- File access is **allowlist-scoped** ([security.md](./security.md))  
