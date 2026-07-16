# Advanced: Adapters

IONIC isolates platform details behind adapters:

| Area | Adapter idea |
|------|----------------|
| Runtime | `RuntimeAdapter` / `nodeRuntimeAdapter` |
| Database | `DatabaseAdapter` (postgres/mysql/sqlite/mongodb stubs) |
| Auth | `AuthProvider` |
| AI | `AiProvider` |
| Deploy | Deploy target adapters (Phase 10) |

Apps depend on facades (`db`, `auth`, `ai`), not drivers.

## Next

→ [architecture/packages.md](../architecture/packages.md)
