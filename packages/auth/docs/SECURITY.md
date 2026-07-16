# Security — @ionicfw/auth

Aligned with framework [security.md](../../../docs/architecture/security.md). This package is scaffold-only; the following are **design defaults** for Phase 9.

## Session cookies (default)

- `httpOnly`, `Secure` (HTTPS), `SameSite=Lax` or `Strict`
- Rotate session id on login (fixation protection)
- CSRF token required for cookie-session mutating methods (POST/PUT/PATCH/DELETE)

## JWT

- Short access-token TTL (config default hint: 900s)
- Prefer refresh-token rotation; store refresh server-side when possible
- Never put secrets or long-lived tokens in localStorage for browser apps when sessions suffice

## OAuth (Google, GitHub, Discord)

- Validate `state` parameter (CSRF)
- Strict **redirect URI allowlist** (`redirectAllowlist` in config)
- Do not trust email verified claims without provider docs review

## Email / password

- Rate-limit login and reset flows
- Avoid user enumeration in error messages
- Hash with argon2id or bcrypt (not plain SHA) when CredentialStore is implemented

## RBAC

- `auth.hasRole` / `hasPermission` are authorization helpers — always evaluate on the server
- Roles/permissions on `AuthUser` are claims; treat as untrusted until loaded from your store

## Secrets

- `AUTH_SECRET` / provider client secrets: environment only
- Never log tokens or passwords
- Keep auth modules out of client emit graphs (compiler server-only)

## Reporting

Treat auth/session changes with heightened review until a public security policy ships (Phase 12).
