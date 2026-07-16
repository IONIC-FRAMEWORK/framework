# Architecture — @ionicfw/ui

## Responsibility

Modern UI utilities: theme/dark mode, animation helpers, glassmorphism-ready, a11y by default.

## Phase gate

Implementation is deferred to **Phase 4+**. Phase 1 freezes the public export surface and documentation so later work can proceed without redesign.

## Boundaries

- Depend only on declared workspace packages (see package.json).
- Never import @ionicfw/compiler from runtime packages (IR-only boundary).
- Keep the public API in `src/index.ts`.
