# @ionicfw/database

> **Not published to npm yet.** Install from this monorepo via `workspace:*` until the first release.

ORM facade and adapter contracts for IONIC Framework.

> **Status:** Phase 8 **scaffold only**. No real database engine yet. Every operation throws `IonicError` (`IONIC_DATABASE_NOT_IMPLEMENTED`).

## Install

```bash
pnpm add @ionicfw/database
```

## Future API

```ts
import { db, createDatabase } from "@ionicfw/database";

await db.user.find();

await db.user.create({
  name: "Luka",
});

const client = createDatabase({
  provider: "postgres",
  url: process.env.DATABASE_URL,
});
```

Today these calls throw:

```text
Database module is not implemented yet. Coming in future versions.
```

## Planned adapters

| Provider | Status |
|----------|--------|
| PostgreSQL | Interface + stub |
| MySQL | Interface + stub |
| SQLite | Interface + stub |
| MongoDB | Interface + stub |

Zero driver dependencies until Phase 8 implementation.

## Docs

- [Architecture](./docs/ARCHITECTURE.md)
- [API](./docs/API.md)
- [Examples](./docs/EXAMPLES.md)
- [Best practices](./docs/BEST_PRACTICES.md)
