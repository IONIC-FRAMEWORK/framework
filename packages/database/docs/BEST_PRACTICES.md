# Best practices — @ionicfw/database

## Do not implement drivers early

Keep this package free of native/SQL drivers until Phase 8. Scaffold interfaces first so apps and server can type against a stable API.

## Parameterized only

When the engine lands, all queries must use adapter `execute(statement, params)` — never concatenate user input into SQL/NoSQL filters as strings.

## Prefer the facade

Apps should use `db.model.*`, not raw adapters. Adapters are an internal extension point for providers and plugins.

## Config from env later

Plan on `DATABASE_URL` + `provider` in `ionic.config` — `resolveDatabaseConfig` already accepts those fields without connecting.

## Request scope

Once server wiring lands, prefer `RequestContext.db` over a global mutable client for per-request transactions.
