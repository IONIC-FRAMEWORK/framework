# Examples — @ionicfw/auth

## Intended usage (throws on login today)

```ts
import { auth, createAuth, hasRole } from "@ionicfw/auth";

await auth.login({ email: "luka@example.com", password: "secret" });

const user = auth.user();
auth.hasRole("admin");
await auth.logout();

// Pure RBAC on any user object
hasRole({ id: "1", roles: ["admin"], permissions: [] }, "admin");
```

## Server middleware

```ts
import { createAuth, createAuthMiddleware, requireAuth } from "@ionicfw/auth";

const auth = createAuth({ strategy: "session", providers: ["email", "github"] });

const soft = createAuthMiddleware(auth); // always continues (scaffold)
const hard = requireAuth(auth);          // throws until Phase 9
```

## OAuth stub

```ts
import { googleProvider } from "@ionicfw/auth";

// Throws — no SDK yet
await googleProvider.getAuthorizationUrl("csrf-state");
```
