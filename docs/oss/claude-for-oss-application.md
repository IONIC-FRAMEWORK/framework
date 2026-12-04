# Claude for Open Source — eligibility check and application draft

Source of requirements: https://claude.com/contact-sales/claude-for-oss (read 2026-12-04). The program offers 6 months of Claude Ultra. Acceptance is Anthropic's decision; nothing here guarantees it.

## Verified project metrics (GitHub public pages, 2026-12-04)

| Metric | Value |
|---|---|
| Stars / forks / watchers | 2 / 0 / 0 |
| Commits on main (before this work) | 13 |
| External contributors with merged PRs | 0 shown |
| Dependent repositories / packages | 0 / 0 |
| npm downloads | none — packages are not published (`npm view` returns E404 for all 13 names) |
| OpenSSF Criticality Score | not computed; expected far below 0.4 for a new repo |

## Against the listed categories

| Category | Threshold | Project | Met? |
|---|---|---|---|
| Maintainers / library authors | 500 dependent repos, or 100 dependent packages, or 200,000 monthly downloads | 0 / 0 / 0 | No |
| Core contributors | listed committer on a recognized foundation/language project | no | No |
| Active contributors | 100 merged PRs in others' repos (12 mo.) | not assessed for the maintainer | Unknown |
| Community builders | 20 external contributors with merged PRs (12 mo.) | 0 | No |
| Critical infrastructure | OpenSSF criticality ≥ 0.4 | not near | No |
| Catch-all: "something the ecosystem quietly depends on" | discretionary | nothing depends on it | Weak |

**Assessment:** the project does not meet any listed threshold on verified numbers. The only open path is the discretionary catch-all, which expects an ecosystem dependency that does not exist yet. The maintainer might still qualify under "Active contributors" if they have 100+ merged PRs elsewhere — that should be checked on their GitHub profile and, if true, stated. Otherwise the honest options are: apply anyway with candid answers (low odds), or wait until there is real adoption. Do not inflate numbers.

## Draft answers (accurate as of today; edit the bracketed items)

**1. Tell us about the project's reach and impact.**

IONIC Framework (github.com/IONIC-FRAMEWORK/framework, MIT) is an early-stage, pre-1.0 TypeScript full-stack framework: file-based routing, server-side rendering, signals-based reactivity, a SQLite data layer, JWT/password primitives and pluggable AI providers. It is independent of, and unrelated to, the Ionic mobile framework.

I want to be direct about reach: it is new and small. The repository has 2 stars, 0 forks, 0 dependent repositories, no external contributors yet, and the packages are not yet on npm, so there are no downloads to report. I don't meet the program's quantitative thresholds and I'm not claiming to. What exists today is a tested, working core — 13 packages, an end-to-end suite that builds and boots a real app over HTTP, strict TypeScript, CI on Linux and Windows, and zero known dependency vulnerabilities — plus a candid feature-status matrix separating implemented from planned work. [If true: add your own contribution record to other open-source projects.]

**2. How will you use the subscription for your project?**

Claude would be used as a maintainer's force multiplier on work that is currently bottlenecked by one person: (a) security review of the trust boundaries (static file serving, SSR escaping, JWT handling, SQL parameterization) and writing regression tests for each finding; (b) implementing the missing pieces listed in docs/STATUS.md — client hydration, request middleware, a Postgres driver, the auth session engine — with tests first; (c) triaging and reviewing incoming issues and PRs, and writing good-first-issue descriptions so newcomers can contribute; (d) keeping API docs, changelogs and migration notes accurate as APIs change; (e) maintaining the Anthropic provider in @ionicfw/ai (tool calling, streaming edge cases). All AI-generated changes go through the same CI, tests and human review as any other contribution.

**3. Other information.**

Architecture: a pnpm/Turborepo monorepo of small ESM packages with an enforced dependency graph (scripts/verify-phase1.mjs). Pages and API routes are plain modules under app/; the compiler builds with esbuild using code splitting so routes share module state; the server is a Fetch-style handler on node:http. Development status: working SSR workflow and tested primitives; hydration/HMR, non-SQLite databases, login/OAuth and hosted deploy targets are explicitly marked planned. I would rather be declined on accurate information than accepted on inflated information. Roadmap, governance, security policy and starter issues are all in the repository.
