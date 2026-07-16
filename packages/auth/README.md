# @ionicfw/auth

> **Not published to npm yet.** Install from this monorepo via `workspace:*` until the first release.

Modular, provider-based authentication for IONIC Framework.

> **Status:** Phase 9 **scaffold only**. No OAuth SDKs, password hashing, or database wiring yet. Mutating APIs throw `IonicError` (`IONIC_AUTH_NOT_IMPLEMENTED`).

## Install

```bash
pnpm add @ionicfw/auth
```

## Future API

```ts
import { auth, createAuth } from "@ionicfw/auth";

await auth.login({ email: "luka@example.com", password: "…" });

auth.user();
auth.hasRole("admin");
await auth.logout();
```

Today `login` / `logout` throw; `user()` returns `null`.

## Architecture

- Provider system (email + OAuth stubs)
- Session + JWT contracts
- RBAC helpers (`hasRole` / `hasPermission`)
- Temporary memory storage interfaces (no DB)
- Server middleware hooks

See [docs/SECURITY.md](./docs/SECURITY.md) for security defaults.

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [API](./docs/API.md)
- [Examples](./docs/EXAMPLES.md)
- [Best practices](./docs/BEST_PRACTICES.md)
- [Security](./docs/SECURITY.md)
