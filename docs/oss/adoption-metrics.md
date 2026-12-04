# Measuring adoption (legitimate sources only)

| Signal | Where | Notes |
|---|---|---|
| npm downloads | `https://api.npmjs.org/downloads/point/last-month/@ionicfw/cli` | Only after publish. Includes CI/mirror traffic — treat as an upper bound. |
| Dependents | GitHub → Insights → Dependency graph → Dependents | Public repos only. |
| Contributors | GitHub → Insights → Contributors; `git shortlog -sn` | |
| External merged-PR authors | `gh pr list --state merged --json author` | Relevant to the program's "20 external contributors" category. |
| OpenSSF Scorecard | `.github/workflows/scorecard.yml` → badge/`scorecard.dev` | Runs weekly after the repo enables Actions. |
| Criticality score | `pip install criticality_score` → `criticality_score --repo github.com/IONIC-FRAMEWORK/framework` | Needs `GITHUB_AUTH_TOKEN`. A new repo will score far below 0.4. |
| Benchmarks | `pnpm bench` | Machine-specific; always publish the Node version/OS. |

Never buy stars/downloads, run engagement bots, or publish unreproducible numbers.
