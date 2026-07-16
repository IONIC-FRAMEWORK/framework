# Architecture — @ionicfw/auth

## Responsibility

Built-in auth: Google, GitHub, Discord, email, JWT/sessions, roles, permissions.

## Phase gate

Implementation is deferred to **Phase 9**. Phase 1 freezes the public export surface and documentation so later work can proceed without redesign.

## Boundaries

- Depend only on declared workspace packages (see package.json).
- Never import @ionicfw/compiler from runtime packages (IR-only boundary).
- Keep the public API in `src/index.ts`.
