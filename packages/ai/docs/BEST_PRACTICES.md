# Best practices — @ionicfw/ai

## Never hardcode vendors in apps

Depend on `AiProvider` and inject via `defineAiProvider` or plugins (`ai:providers` hook).

## Secrets in environment only

Use `apiKeyEnv` names (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY`). Never commit keys.

## Scope file access

Pass `fileAllowlist` for assistant / CLI commands that touch the filesystem.

## Prefer streaming for long output

Use `ai.stream` when UX needs progressive tokens (Phase 11 implementations).

## Keep CLI thin

`@ionicfw/cli` should call `AI_CLI_COMMANDS` — business logic stays in `@ionicfw/ai`.
