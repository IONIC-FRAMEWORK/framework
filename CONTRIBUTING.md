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
pnpm test && pnpm test:e2e && pnpm lint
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
- Unimplemented features must throw honest `NOT_IMPLEMENTED` errors and be listed as Planned in [docs/STATUS.md](docs/STATUS.md) — never fake engines

## Versioning & releases

See [VERSIONING.md](VERSIONING.md). Releases use Changesets (`pnpm changeset`); only maintainers publish.

## Security

Report vulnerabilities via [SECURITY.md](SECURITY.md) — do not open public issues for exploitable bugs.

## License

By contributing, you agree your work is licensed under the MIT License ([LICENSE](LICENSE)).
