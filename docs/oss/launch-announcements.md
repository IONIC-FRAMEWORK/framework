# Launch drafts (do not post until maintainers approve and packages are published)

Principles: lead with what works, say what doesn't, ask for specific feedback, disclose the name similarity, respond to every comment, post once per community and follow each community's self-promotion rules.

## Show HN

**Title:** Show HN: IONIC Framework – a small TypeScript SSR framework with signals and file routing (pre-1.0)

I've been building IONIC Framework, a TypeScript full-stack framework (unrelated to the Ionic mobile framework — same-ish name, different project). Today it can: create/build/run a server-rendered app with file-based routes, layouts, JSON API routes and static files; use SQLite through a small parameterized ORM; sign JWTs; and call Anthropic/OpenAI-compatible/local models.

What it can't do yet (and the docs say so): client hydration/HMR, Postgres, a login/session engine, hosted-platform deploys. It's 0.1.x and APIs will change.

Numbers on my Windows laptop (Node 25, same-process load generator, `pnpm bench`): ~2.2k SSR req/s for the example page. That's a lower bound dominated by the client, not a comparison with other frameworks.

I'd love feedback on the routing conventions and on what a minimal "real" app is missing. Repo: https://github.com/IONIC-FRAMEWORK/framework

## Reddit (r/typescript, r/node — check each sub's rules)

**Title:** I built a small TypeScript SSR framework (file routing, signals, SQLite, AI providers) — looking for feedback on the design

Body: same as above, plus a short code snippet of `app/api/notes/route.ts` and `app/notes/[id].ts`, and the STATUS.md link.

## Dev.to article outline

1. Why I built it (honest motivation, name disclaimer)
2. A page, a layout, an API route in 20 lines
3. How the production build keeps module state shared (code splitting) — the bug I hit
4. Securing a tiny static file server (path traversal tests)
5. What's missing + how to contribute (link good-first-issues.md)

## Other venues

Node.js Weekly / TypeScript Weekly (submit via their forms), Lobsters (only if invited-tag rules are met), relevant Discords (read #rules, no cross-spam).
