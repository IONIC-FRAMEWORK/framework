# Governance

IONIC Framework is a small, maintainer-led open-source project (MIT).

## Roles

- **Maintainers** — merge PRs, cut releases, set roadmap, enforce the [Code of Conduct](CODE_OF_CONDUCT.md). Currently the repository owners listed on the GitHub organization.
- **Contributors** — anyone who opens issues or PRs. Sustained, quality contributions lead to an invitation to become a maintainer.

## Decisions

- Day-to-day: lazy consensus on PRs; one maintainer approval to merge, two for breaking changes.
- Architecture: changes to [docs/architecture/MASTER.md](docs/architecture/MASTER.md) (dependency edges, package boundaries) need a written proposal in an issue and maintainer approval.
- Releases: semver via Changesets; a maintainer merges the "Version Packages" PR. Publishing requires maintainer-held npm credentials.

## Becoming a maintainer

Roughly: several merged non-trivial contributions, constructive reviews, and adherence to the Code of Conduct. Nominations are discussed among current maintainers.

## Conflicts

Unresolved disagreements are decided by the maintainers; conduct issues follow the Code of Conduct enforcement process.
