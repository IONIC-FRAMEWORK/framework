# Contributing to IONIC Framework

Thanks for helping. This project is **pre-1.0**: architecture is locked; features ship in gated phases.

## Before you start

1. Read [docs/architecture/MASTER.md](docs/architecture/MASTER.md) (do not contradict locked edges)
2. Skim [ROADMAP.md](ROADMAP.md) / [docs/roadmap.md](docs/roadmap.md)
3. Follow the code of conduct: [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)

Full contributor guides: [docs/contributing/](docs/contributing/index.md).

## Prerequisites

- **Node.js** ≥ 20
- **pnpm** 9.x (`packageManager` field in root `package.json`)

## Setup

```bash
pnpm install
pnpm build
pnpm test
pnpm verify:phase1
```

CLI from this repo:

```bash
pnpm ionic --help
# or: cd packages/cli && npm link
```

## Boundaries

- Respect the dependency allowlist enforced by `scripts/verify-phase1.mjs` and [docs/architecture/dependency-graph.md](docs/architecture/dependency-graph.md)
- Prefer small, focused PRs with tests for behavior changes
- Update `packages/*/docs/API.md` when public exports change
- Scaffold packages (auth, database, ai, …) must keep **honest** errors — do not fake engines

## Versioning & releases

See [VERSIONING.md](VERSIONING.md). Do not publish `@ionicfw/*` to npm until maintainers cut a release.

## Security

Report vulnerabilities via [SECURITY.md](SECURITY.md) — do not open public issues for exploitable bugs.

## License

By contributing, you agree your work is licensed under the MIT License ([LICENSE](LICENSE)).
