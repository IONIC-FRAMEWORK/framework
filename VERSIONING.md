# Versioning strategy

IONIC Framework uses **Semantic Versioning** for all `@ionicfw/*` packages.

Docs versioning (site): [docs/VERSIONING.md](docs/VERSIONING.md).

## Current state

| Item | Value |
|------|-------|
| Monorepo / packages | `0.1.0` |
| npm publish | **Not yet** — source-only on GitHub |
| Lockstep | All `@ionicfw/*` packages share the same version until `1.0.0` |

`CURRENT_VERSION` in `@ionicfw/shared` must match package.json versions.

## Semver rules (0.x)

| Change | Bump |
|--------|------|
| Breaking public API / IR / AppManifest contract | `0.MINOR` (treat minor as breaking in 0.x) or jump to `1.0.0` when stable |
| New features, backward-compatible | `0.MINOR` or `PATCH` for tiny fixes |
| Bug fixes | `PATCH` |

From **1.0.0** onward: standard SemVer (MAJOR breaking, MINOR features, PATCH fixes).

## Breaking-change gates

Changes to **`IonicIR.version`**, future **`AppManifest.version`**, or published package APIs require:

1. Version bump per table above
2. Entry in [CHANGELOG.md](CHANGELOG.md)
3. Migration note under `docs/guides/` when user-facing

## npm publish checklist (maintainers)

1. `pnpm install && pnpm build && pnpm test && pnpm verify:phase1`
2. Update CHANGELOG + versions in all publishable `package.json` + `CURRENT_VERSION`
3. Ensure each package has `"files"`, `prepublishOnly`, and MIT license
4. `pnpm publish -r --access public` (or Changesets when adopted)
5. Git tag `vX.Y.Z` and GitHub Release

## Scaffold honesty

Packages that only throw `IONIC_*_NOT_IMPLEMENTED` must stay documented as scaffolds. Do not mark them “stable” on npm until engines ship.

## Future automation

Changesets (or similar) may be added later. Until then, versions are bumped manually in lockstep.
