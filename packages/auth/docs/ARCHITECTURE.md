# Architecture — @ionicfw/auth

## Responsibility

Provider-based authentication: email/password, OAuth, sessions, JWT, roles, and permissions — integrated with `@ionicfw/server` middleware and future `RequestContext.user`.

## Phase gate

**Scaffold complete / providers & engine pending (Phase 9).** Interfaces are frozen for compatibility. Runtime login/session IO throws until implementation.

## Layers

```text
App / handlers
      │
      ▼
 createAuth() / auth     ← login, user, RBAC
      │
  ┌───┼───┬────────┐
Providers  Session  JWT
(email/OAuth stubs)  (store) (issuer stub)
      │
 Temporary UserStore / CredentialStore  (no database yet)
      │
 createAuthMiddleware / requireAuth  → @ionicfw/server Middleware
```

## Boundaries

- Depends on `@ionicfw/server` (middleware types) and `@ionicfw/shared` only.
- No OAuth SDKs, bcrypt/argon2, or jose until Phase 9.
- No `@ionicfw/database` yet — use temporary storage interfaces.
- Secrets never in client bundles (compiler server-only graph).

## Future wiring

Auth middleware validates session cookie or JWT and attaches `AuthUser` to `RequestContext.user` ([data-flow.md](../../../docs/architecture/data-flow.md)).
