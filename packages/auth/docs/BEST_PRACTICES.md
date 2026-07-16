# Best practices — @ionicfw/auth

## Enforce RBAC on the server

Never rely on client-only `hasRole` checks. Use middleware + handler checks after `RequestContext.user` is set.

## Prefer sessions for browsers

Default strategy is `session` with httpOnly cookies. Use JWT for APIs/mobile with short TTL.

## Allowlist OAuth redirects

When OAuth lands, reject unknown `redirect_uri` values (open-redirect prevention).

## No secrets in client code

`secret`, client IDs for confidential flows, and credential stores stay server-only.

## Do not fake persistence

Scaffold storage throws on purpose — wait for Phase 9 rather than shipping insecure in-memory auth in production.
