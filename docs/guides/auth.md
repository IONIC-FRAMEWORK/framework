# Guide: Auth

`@ionicfw/auth` is a **Phase 9 scaffold**: interfaces for email/OAuth, sessions, JWT, RBAC, and middleware — engines throw until implemented.

```ts
import { auth, createAuth, hasRole } from "@ionicfw/auth";

await auth.login({ email: "a@b.c", password: "…" }); // throws today
auth.user(); // null
auth.hasRole("admin"); // false when logged out

hasRole({ id: "1", roles: ["admin"], permissions: [] }, "admin"); // true
```

## Middleware

```ts
import { createAuthMiddleware, requireAuth } from "@ionicfw/auth";

createAuthMiddleware(createAuth()); // soft: always next()
requireAuth(); // throws until engine lands
```

## Security defaults

httpOnly sessions, CSRF on mutating cookie routes, short-lived JWT, OAuth redirect allowlists — see [packages/auth/docs/SECURITY.md](../../packages/auth/docs/SECURITY.md) and [architecture/security.md](../architecture/security.md).

## Next

→ [API: Auth](../api/auth.md)
