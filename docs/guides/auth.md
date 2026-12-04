# Authentication

Status: **JWT and password hashing implemented.** The login/session engine, OAuth and RBAC middleware are scaffolds (they throw `IONIC_AUTH_NOT_IMPLEMENTED`).

```ts
import { createJwtIssuer, hashPassword, verifyPassword } from "@ionicfw/auth";

const jwt = createJwtIssuer({ secret: process.env.AUTH_SECRET! }); // >= 32 chars required
const stored = await hashPassword("correct horse");                // scrypt, random salt
if (await verifyPassword(input, stored)) {
  const { accessToken, refreshToken } = await jwt.sign({ id: "u1", roles: ["admin"], permissions: [] });
  const claims = await jwt.verify(accessToken);                     // null if invalid/expired
}
```

Security properties (covered by tests): HS256 only (`alg=none` and other algorithms rejected), constant-time signature check, expiry enforced, refresh tokens cannot be used as access tokens. **Not provided:** refresh-token rotation/revocation (needs a server-side store), rate limiting, cookies/sessions.
