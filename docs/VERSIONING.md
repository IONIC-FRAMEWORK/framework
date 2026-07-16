# Documentation versioning strategy

**Status:** Strategy locked for when docs site + releases ship.

Package / npm versioning: [VERSIONING.md](../VERSIONING.md) (root).

## Principle

Docs versions track **`@ionicfw/*` package semver**, not calendar dates.

| Framework release | Docs |
|-------------------|------|
| `0.x` (current) | `main` branch docs = latest |
| Tagged release `v0.1.0` | Git tag + optional `docs/v0.1` snapshot |
| Major bump (`1.0.0`) | New docs major; previous major kept under `/v0/` |

## Branching

- **`main`**: always the current pre-release / latest docs
- Release process: tag the monorepo; docs site build can use that tag as a versioned deploy

## Breaking changes

Breaking changes to **`IonicIR.version`**, **`AppManifest.version`**, or public package APIs require:

1. Major version bump (see [architecture/MASTER.md](./architecture/MASTER.md) change control)
2. A **Migration** guide under `guides/` (e.g. `guides/migration-v1.md`)
3. Callouts on affected API pages

## Scaffold honesty

While packages are scaffold-only (auth, database, AI stubs), docs must say so clearly. Do not version “stable” until the engine ships.

## URL scheme (future site)

```text
https://docs.ionicfw.dev/          → latest
https://docs.ionicfw.dev/v0/       → 0.x freeze
```

Default link from README always points at **latest**.
