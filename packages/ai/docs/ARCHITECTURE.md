# Architecture — @ionicfw/ai

## Responsibility

AI-first provider plugin system (OpenAI, Anthropic, Google, local) without changing framework core.

## Phase gate

Implementation is deferred to **Phase 11**. Phase 1 freezes the public export surface and documentation so later work can proceed without redesign.

## Boundaries

- Depend only on declared workspace packages (see package.json).
- Never import @ionicfw/compiler from runtime packages (IR-only boundary).
- Keep the public API in `src/index.ts`.
