# Architecture — @ionicfw/deploy

## Responsibility

One-command deployment adapters for VPS, Docker, Railway, Coolify, Cloudflare, Vercel, Netlify.

## Phase gate

Implementation is deferred to **Phase 10**. Phase 1 freezes the public export surface and documentation so later work can proceed without redesign.

## Boundaries

- Depend only on declared workspace packages (see package.json).
- Never import @ionicfw/compiler from runtime packages (IR-only boundary).
- Keep the public API in `src/index.ts`.
