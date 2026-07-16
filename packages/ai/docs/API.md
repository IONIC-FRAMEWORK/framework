# API — @ionicfw/ai

## Client

| Export | Description |
|--------|-------------|
| `createAi(options?)` / `createAiClient` | Build client |
| `ai` | Default singleton (stub openai) |

### Methods

`generate`, `chat`, `complete`, `analyze`, `stream`, `runCommand`

## Providers

`defineAiProvider`, `registerProvider`, `getProvider`, `createProvider`, plus stubs: `openaiProvider`, `anthropicProvider`, `googleProvider`, `localProvider`.

## Config

`resolveAiConfig` — provider (default `openai`), model, temperature, `apiKeyEnv`, `fileAllowlist`.

## Templates / context / tools

- `definePromptTemplate` / `renderTemplate`
- `createConversationBuffer`
- `ToolDefinition` / `ToolCall` / `ToolResult`

## Assistant + CLI

- `createAssistant(client)` → `explain` / `fix` / `optimize` / `test` / `generate`
- `AI_CLI_COMMANDS` / `getAiCliCommand` for `ionic ai *`

## Errors

`IONIC_AI_NOT_IMPLEMENTED` — AI module is not implemented yet. Coming in future versions.
