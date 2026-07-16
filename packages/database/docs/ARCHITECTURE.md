# Architecture — @ionicfw/database

## Responsibility

Built-in ORM facade with a simple db.model.find/create/update/delete API.

## Phase gate

Implementation is deferred to **Phase 8**. Phase 1 freezes the public export surface and documentation so later work can proceed without redesign.

## Boundaries

- Depend only on declared workspace packages (see package.json).
- Never import @ionicfw/compiler from runtime packages (IR-only boundary).
- Keep the public API in `src/index.ts`.
