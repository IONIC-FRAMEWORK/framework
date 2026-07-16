# Architecture overview

**Status: Architecture Locked** — see [MASTER.md](./MASTER.md) for the canonical complete design.

IONIC Framework (`@ionicfw/*`) is an AI-first, zero-config full-stack TypeScript framework.

It is **not** a React clone. Rendering is built on fine-grained Signals (Solid-like) with a custom JSX transform pipeline, selective hydration, and a compiler IR designed for a future Rust rewrite. Compiler and runtime communicate through **`AppManifest`**, never by importing each other.

## Locked decisions

| Decision | Choice |
|---|---|
| Rendering | Custom JSX + Signals (no VDOM) |
| Compiler ↔ Runtime | `AppManifest` JSON artifact |
| Plugins | Hook-based `IonicPlugin` (CLI + server hosts) |
| Request scope | `RequestContext` (AsyncLocalStorage on Node) |
| npm scope | `@ionicfw/*` |
| Monorepo | pnpm workspaces + Turborepo |
| Compiler | TypeScript today, stable IR v1 for Rust later |
| Config | Convention first; optional `ionic.config.ts` |
| Runtime | Node.js first via `RuntimeAdapter` |

## Principles

1. Zero configuration for common paths  
2. Maximum performance  
3. AI-first architecture without vendor lock-in  
4. Beginner friendly; designed for production (pre-1.0 — see [roadmap](../roadmap.md))  
5. Strict TypeScript, modular packages, minimal dependencies  

## High-level flow

```text
app/ (routes + handlers)
        │
        ▼
  @ionicfw/compiler   (parse → IR → optimize → emit → AppManifest)
        │
        ▼
  @ionicfw/runtime    (SSR / hydrate / client)  ← reads AppManifest
        │
   ┌────┴────┐
   ▼         ▼
signals    router → server (RequestContext) → auth
              │
           database / deploy / ai
```

## Topic index

Start at [MASTER.md](./MASTER.md). Deep-dives: [folder-structure.md](./folder-structure.md), [dependency-graph.md](./dependency-graph.md), [data-flow.md](./data-flow.md), [rendering-pipeline.md](./rendering-pipeline.md), [build-pipeline.md](./build-pipeline.md), [runtime-lifecycle.md](./runtime-lifecycle.md), [cli-lifecycle.md](./cli-lifecycle.md), [plugin-system.md](./plugin-system.md), [security.md](./security.md), [testing-strategy.md](./testing-strategy.md).

## Phase discipline

Work proceeds in gated phases. After each phase: review → refactor → freeze contracts → continue.

See [../roadmap.md](../roadmap.md).
