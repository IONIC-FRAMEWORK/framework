# Examples — @ionicfw/database

## Intended usage (throws today)

```ts
import { db, createDatabase } from "@ionicfw/database";

// Default client
await db.user.find();

await db.user.create({ name: "Luka" });

// Explicit provider (still a stub)
const client = createDatabase({
  provider: "postgres",
  url: "postgres://localhost:5432/ionic",
  pool: { min: 1, max: 10 },
});

await client.post.find({ where: { published: true }, take: 10 });
```

Expected error:

```ts
import { IonicError } from "@ionicfw/shared";

try {
  await db.user.find();
} catch (e) {
  // e instanceof IonicError
  // e.code === "IONIC_DATABASE_NOT_IMPLEMENTED"
}
```

## Adapter stubs

```ts
import { createAdapter } from "@ionicfw/database";

const adapter = createAdapter("sqlite");
// adapter.name === "sqlite"
await adapter.connect({ url: "file:./dev.db" }); // throws
```
