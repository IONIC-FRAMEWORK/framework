# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Maintainer pass: SSR identifier hardening, CLI validation, honest docs, shared unit tests

## [0.1.0] — 2026-07-16

Initial public **source** release of the IONIC Framework monorepo.

> **Not published to npm yet.** Clone this repository and use `pnpm` workspaces. Tag `v0.1.0` marks the architecture lock + implemented core packages.

### Added

- Monorepo with 13 `@ionicfw/*` packages (all `0.1.0`) under MIT
- Architecture lock: [`docs/architecture/MASTER.md`](docs/architecture/MASTER.md)
- Implemented core: `@ionicfw/signals`, `@ionicfw/runtime`, `@ionicfw/router`, `@ionicfw/server` (streaming SSR)
- CLI (`@ionicfw/cli`): `create`, `doctor`, `build` (placeholder), `benchmark`, `dev`/`deploy` readiness diagnostics
- Compiler IR v1 TypeScript types (`@ionicfw/compiler`); pipeline stages throw until Phase 3
- Scaffold APIs (clear `IONIC_*_NOT_IMPLEMENTED` errors): auth, database, ai, deploy, ui, devtools
- Root benchmarks harness (`pnpm bench` / `ionic benchmark`)
- Docs IA under `docs/` (site pending)
- `pnpm verify:phase1` dependency-graph + docs gate

### Known limitations

- Packages are **not** on the npm registry
- `ionic dev` exits with a diagnostic until compiler + HTTP listener land
- Auth / database / AI / deploy engines throw by design (scaffolds)
- `RequestContext` and `AppManifest` types are not yet in `@ionicfw/shared`
- Lint tooling is deferred (no ESLint config yet)

[Unreleased]: https://github.com/IONIC-FRAMEWORK/framework/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/IONIC-FRAMEWORK/framework/releases/tag/v0.1.0
