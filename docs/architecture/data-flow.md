# Data flow

How data moves through IONIC at build time, request time, and AI-assist time. See [MASTER.md](./MASTER.md).

## Build-time flow

```text
app/** (pages, layouts, GET/POST handlers)
        │
        ▼
  @ionicfw/compiler
        │  parse → IonicIR v1 → optimize → emit
        ▼
  .ionic/dist/
        ├── client/          # browser ESM chunks
        ├── ssr/             # server render modules
        ├── assets/          # css, static hashed files
        └── app.manifest.json
```

- Source of truth for routes and islands: filesystem under `app/` plus compiler discovery.
- **`AppManifest`** is the durable hand-off to runtime/server. No compiler imports at runtime.

## HTTP request flow (production)

```mermaid
sequenceDiagram
  participant Client
  participant Server
  participant Auth
  participant Router
  participant Handler
  participant Runtime
  Client->>Server: HTTP request
  Server->>Server: create RequestContext
  Server->>Auth: authenticate when configured
  Auth-->>Server: user or null
  Server->>Router: match pathname
  alt API route
    Router->>Handler: exported GET POST etc
    Handler-->>Client: JSON or Response
  else Page route
    Router->>Runtime: renderToStream page module
    Runtime-->>Client: HTML stream plus manifest asset refs
  end
  Server->>Server: clear RequestContext
```

### API handlers

```ts
export const GET = () => ({ message: "Hello" })
```

Handlers may read `getRequestContext()` for `user`, `db`, and `requestId`. They return plain objects (JSON) or structured response envelopes defined by `@ionicfw/server`.

### Page routes

Default export is a component. SSR uses the **ssr** emit; the client hydrates using **hydration** entries from `AppManifest`.

## Client navigation flow

```text
click / soft navigate
  → router match
  → load page module (client chunk)
  → optional loader data (future)
  → update DOM via Signals / island mounts
  → update history API
```

Full document reloads still work: server SSR + hydrate.

## AI command flow

```text
ionic ai <command> [args]
  → CLI resolves AiProvider via plugin hook ai:providers
  → @ionicfw/ai createAiClient
  → provider.generate({ prompt, system, model })
  → result text / structured patches
  → apply only within scoped file allowlist
  → emit Diagnostics for failures
```

Providers never receive unconstrained filesystem access by default. Scope is declared by the CLI command implementation (Phase 11).

## Auth → RequestContext

```text
middleware (auth)
  → validate session cookie or JWT
  → attach AuthUser to RequestContext.user
  → downstream handlers/pages read context
```

## Database → RequestContext

```text
server boot or first use
  → createDatabase(options)
  → store client on RequestContext.db (per request or pooled singleton + per-request tx)
```

Pooling strategy is an implementation detail of `@ionicfw/database`; the **interface** exposed to apps is `db.model.find|create|update|delete`.

Related: [runtime-lifecycle.md](./runtime-lifecycle.md), [build-pipeline.md](./build-pipeline.md), [security.md](./security.md).
