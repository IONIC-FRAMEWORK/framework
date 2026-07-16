# API — @ionicfw/auth

## Client

| Export | Description |
|--------|-------------|
| `createAuth(options?)` | Auth client instance |
| `auth` | Default singleton |

### `AuthClient`

| Method | Now |
|--------|-----|
| `login(input)` | throws `IONIC_AUTH_NOT_IMPLEMENTED` |
| `logout()` | throws |
| `user()` | `null` |
| `session()` | `null` |
| `hasRole(role)` | `false` if no user |
| `hasPermission(perm)` | `false` if no user |
| `signIn` / `signOut` / `getUser` | compatibility aliases (throw / throw) |

## Config

`resolveAuthConfig` — defaults `strategy: "session"`, `providers: ["email"]`, `sessionCookie: "ionic_session"`.

## Providers

`emailProvider`, `googleProvider`, `githubProvider`, `discordProvider`, `getProvider`, `registerProvider` (register throws).

## Session / JWT / storage

| Export | Role |
|--------|------|
| `SessionStore` / `createMemorySessionStore` | Temporary session persistence |
| `createSessionManager` | Session lifecycle facade |
| `JwtIssuer` / `createJwtIssuerStub` | Token sign/verify stubs |
| `UserStore` / `CredentialStore` | Temp user + password interfaces |

## RBAC

`hasRole(user, role)`, `hasPermission(user, permission)`, `hasAnyRole`, `hasAllPermissions` — pure helpers.

## Middleware

| Export | Behavior |
|--------|----------|
| `createAuthMiddleware(client)` | Soft: always `next()` |
| `requireAuth()` | Throws until engine lands |

## Errors

`IONIC_AUTH_NOT_IMPLEMENTED` — Authentication module is not implemented yet. Coming in future versions.
