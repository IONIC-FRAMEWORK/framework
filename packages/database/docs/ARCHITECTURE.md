# Architecture — @ionicfw/database

## Responsibility

Typed ORM facade (`db.model.find|create|update|delete`) plus a swappable **adapter** layer for Postgres, MySQL, SQLite, and MongoDB.

## Phase gate

**Scaffold complete / engine pending (Phase 8).** Public types and adapter interfaces are frozen for future compatibility. Runtime paths throw `IonicError` until the real engine lands.

## Layers

```text
App / RequestContext.db
        │
        ▼
  createDatabase() / db     ← Proxy ModelDelegate (throws today)
        │
        ▼
  DatabaseAdapter           ← connect / execute / disconnect
        │
   ┌────┼────┬────┐
postgres mysql sqlite mongodb   ← stubs only; no drivers
```

## Boundaries

- Depend only on `@ionicfw/shared`.
- Never import `@ionicfw/compiler` or client runtime packages.
- No `pg` / `mysql2` / `better-sqlite3` / `mongodb` until Phase 8.
- Public ORM API must remain parameterized (no string-built SQL) — see framework [security.md](../../../docs/architecture/security.md).

## Future wiring

Server boot (later) will call `createDatabase(options)` and attach the client to `RequestContext.db` (see [data-flow.md](../../../docs/architecture/data-flow.md)).
