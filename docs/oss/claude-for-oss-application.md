# Claude for Open Source — eligibility assessment and application draft

Requirements source: https://claude.com/contact-sales/claude-for-oss (read 2026-12-04). The program offers six months of Claude Ultra. Anthropic decides acceptance; nothing here guarantees it. **Not submitted.**

## Verified metrics (2026-12-04)

| Metric | Value | Source |
|---|---|---|
| GitHub stars / forks / watchers | 2 / 0 / 0 | GitHub API |
| Repository age | created 2026-07-16 | GitHub API |
| Contributors | 1 (maintainer) | GitHub contributors API |
| External merged PRs | 0 (the only PRs are Dependabot's, unmerged) | GitHub API |
| Dependent repositories / packages | 0 / 0 | GitHub dependency graph |
| npm packages / downloads | none published (`@ionicfw` scope does not exist on npm yet) | npm registry |
| Maintainer's merged PRs in repos they don't own (12 mo.) | 0 | GitHub search |
| OpenSSF Scorecard | 6.5 / 10 (was 4.7 before SHA pinning and least-privilege tokens; CodeQL added since) | api.securityscorecards.dev |
| OpenSSF Criticality Score | not computed; a 5-month-old repo with no dependents will be far below 0.4 | — |

## Eligibility, category by category

| Category | Requirement | Status |
|---|---|---|
| Maintainers and library authors | ≥ 500 dependent repos, ≥ 100 dependent packages, or ≥ 200,000 combined monthly downloads | **Not met** (0 / 0 / 0) |
| Core contributors | Listed committer/maintainer on a recognized foundation or language project | **Not met** |
| Active contributors | ≥ 100 merged PRs in repos you don't own, last 12 months | **Not met** (0) |
| Community builders | One repo with ≥ 20 unique external contributors with merged PRs, last 12 months | **Not met** (0) |
| Critical infrastructure | OpenSSF criticality score ≥ 0.4 | **Not met** |
| Catch-all | "If you maintain something the ecosystem quietly depends on, apply anyway" | **Weak:** nothing depends on the project yet |

**Conclusion:** today the project meets **none** of the published criteria. An application now could only use the discretionary catch-all, and it would be candid about having no ecosystem dependence.

## Strongest legitimate strategy

1. **Do not overstate.** If you apply now, use the answers below unchanged in substance. Expect a low chance of acceptance.
2. **Build the signals the program measures, honestly.** Then reapply when one threshold is met:
   - *Community builders (20 external contributors)* is the most reachable for this repo. Publish to npm, open the 12 drafted starter issues (`docs/oss/good-first-issues.md`), review PRs quickly, and credit contributors.
   - *Active contributors (100 merged PRs elsewhere)* is earned through real fixes to projects you use (pnpm, vitest, esbuild, Node.js docs). Don't open low-value PRs to pad the count.
   - *Downloads/dependents* follow only from real usage after the npm release and launch posts (`docs/oss/launch-announcements.md`).
3. Re-check this document's metrics on the day you apply and update every number.

## Draft answers (accurate as of 2026-12-04; edit only to update facts)

### 1. Tell us about the project's reach and impact.

IONIC Framework (github.com/IONIC-FRAMEWORK/framework, MIT) is a TypeScript full-stack web framework I maintain. It is independent of, and unrelated to, the Ionic mobile framework. It provides file-based routing, server-side rendering, signals-based reactivity, a SQLite data layer, JWT and password primitives, and AI provider integrations (Anthropic, OpenAI-compatible, and local models) in 13 small packages under `@ionicfw/*`.

To be direct about reach: the project is five months old and its reach is small. It has 2 stars, no forks, no dependent repositories, and no external contributors yet. The packages are not on npm yet, so there are no downloads. I know it doesn't meet the program's thresholds, and I'm not claiming it does.

The project's strength today is quality and honesty. It has 178 automated tests, including end-to-end tests that build and boot a real app (SQLite, JWT login, API routes, SSR) over HTTP. CI runs on Linux and Windows with Node 22 and 24. A recent security audit fixed real issues: XSS via attribute names and `javascript:` URLs, missing CSRF protection, unbounded request bodies, error-message leakage, and a transaction-isolation bug. Each fix has a regression test. A public status matrix separates implemented, experimental and planned features, so nobody adopts it on false premises.

### 2. How will you use the subscription for your project?

As a solo maintainer, review and implementation time is my bottleneck. I would use Claude for:

- **Security work:** threat-modelling and reviewing every trust boundary (HTML rendering, static files, SQL building, JWT, request parsing), and writing a regression test for each finding before fixing it.
- **The roadmap's hard parts:** client hydration, request middleware and cookie sessions, a Postgres driver, the auth login/session engine, and AI tool calling. Each is built test-first, and each must pass the same CI and my own review as any human contribution.
- **Contributor experience:** turning roadmap items into well-scoped good-first issues, reviewing incoming PRs promptly, and keeping API docs, the changelog and migration notes accurate.
- **Release engineering:** the first npm release and ongoing semver discipline, including provenance and dependency updates.

All AI-assisted changes are reviewed by me and must pass the full test suite. AI-generated code never ships unreviewed.

### 3. Other information.

The architecture is a pnpm/Turborepo monorepo of ESM packages with an enforced dependency graph. Pages and API routes are plain modules under `app/`. Production builds use esbuild with code splitting, so routes share module state. The server is a Fetch-style handler on `node:http` with built-in CSRF, body-size and output-encoding protections. Database access uses Node's built-in `node:sqlite` with parameterized queries. The AI layer uses plain `fetch`, with no vendor SDKs.

Current status: the server-rendered workflow is working and tested. Hydration/HMR, non-SQLite databases, login/OAuth and hosted deploy targets are explicitly marked as planned. Governance, the security policy, the roadmap, release automation and starter issues are in the repository. I'd rather be declined on accurate information than accepted on inflated numbers. If the project doesn't qualify yet, I plan to reapply once it has real contributors and users.
