# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Security

- SSR: tag/attribute-name validation and `javascript:`/`vbscript:`/`data:text/html` URL blocking (XSS via prop spreading or user URLs)
- Server: CSRF protection for state-changing requests, 1 MiB default body limit, streamed responses, 500 responses no longer echo `err.message`, `public/` symlinks cannot escape the directory
- Hydration payload: `__proto__` keys can no longer replace an object's prototype
- `ionic create`: removed `dangerouslyAllowAllBuilds=true`; only `esbuild` may run install scripts
- CI: GitHub Actions pinned to commit SHAs; least-privilege workflow tokens; release workflow is manual-only

### Fixed (audit)

- Database: queries issued during an open transaction no longer join/roll back with it; failed connects are retried
- Database: `createDatabase<{ model: Row }>()` typing works under `noUncheckedIndexedAccess`
- `ionic create` scaffolds depend on the CLI's own version (was hard-coded `^0.1.0`)
- Static-file check no longer slows every request (~3x on Windows)
- Docs: Node requirement for SQLite corrected to 22.13; quick start rewritten against verified behaviour

### Added

- `createAppHandler`: static `public/` serving (traversal-safe), `route.ts` API handlers, `layout.ts` wrapping, route params/query passed to pages
- `@ionicfw/ai`: real Anthropic Messages, OpenAI-compatible and local (Ollama etc.) providers with streaming (plain `fetch`, no SDK); Google remains planned
- `@ionicfw/database`: working SQLite adapter (`node:sqlite`) + parameterized ORM facade and transactions; other drivers remain planned
- `@ionicfw/auth`: HS256 JWT issuer and scrypt password hashing; login/session engine still scaffold
- `@ionicfw/deploy`: Dockerfile and systemd generators (`ionic deploy --target docker|vps`)
- `@ionicfw/devtools`: diagnostics collector; `@ionicfw/ui`: theme/animation helpers
- End-to-end test suite (`pnpm test:e2e`), ESLint, Prettier, Changesets, CI matrix, OpenSSF Scorecard workflow, `http` benchmark

### Fixed

- Production build now code-splits so routes share module instances; layouts/API routes are compiled
- Server no longer leaks error messages in 500 responses; `localhost` binds loopback only
- Malformed percent-encoding returns 404 instead of 500
- `ionic build` refuses an output dir that contains the project; benchmark build case works on Windows
- Dev dependencies upgraded (vitest 5): `pnpm audit` reports no vulnerabilities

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
