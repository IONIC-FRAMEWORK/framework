# API: Auth

Package: `@ionicfw/auth` · [packages/auth/docs/API.md](../../packages/auth/docs/API.md)

## Client

`createAuth`, `auth` — `login` / `logout` throw (`IONIC_AUTH_NOT_IMPLEMENTED`); `user()` returns `null`.

## RBAC

`hasRole(user, role)`, `hasPermission(user, permission)` — pure helpers.

## Middleware

`createAuthMiddleware` (soft), `requireAuth` (throws)

Scaffold only — no OAuth SDKs or DB.
