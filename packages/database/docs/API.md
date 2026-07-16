# API — @ionicfw/database

## Client

| Export | Description |
|--------|-------------|
| `createDatabase(options?)` | Returns a `DatabaseClient` Proxy (operations throw until Phase 8) |
| `db` | Default singleton placeholder |

### `DatabaseClient`

- Index access: `db.user`, `db.post`, … → `ModelDelegate`
- `$transaction(fn)` — reserved; throws today

### `ModelDelegate`

| Method | Intent |
|--------|--------|
| `find(options?)` | List rows |
| `findOne(options?)` | Single row or `null` |
| `create(data)` | Insert |
| `update(where, data)` | Update |
| `delete(where)` | Delete |
| `count(options?)` | Aggregation (TODO Phase 8) |

## Config

| Export | Description |
|--------|-------------|
| `resolveDatabaseConfig(input?)` | Defaults (`provider: "sqlite"`); no connection |
| `DATABASE_PROVIDERS` | `postgres` \| `mysql` \| `sqlite` \| `mongodb` |

## Adapters

| Export | Description |
|--------|-------------|
| `DatabaseAdapter` | `connect` / `disconnect` / `execute` |
| `createAdapter(provider)` | Built-in stub adapter |
| `getAdapter(provider)` | Lookup stub |
| `registerAdapter(adapter)` | Custom registration (throws until Phase 8) |
| `postgresAdapter` / `mysqlAdapter` / `sqliteAdapter` / `mongodbAdapter` | Placeholders |

## Errors

| Code | Message |
|------|---------|
| `IONIC_DATABASE_NOT_IMPLEMENTED` | Database module is not implemented yet. Coming in future versions. |
