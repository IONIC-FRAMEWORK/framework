# Documentation website architecture

**Status:** Plan only — do **not** build the site in this phase.

## Goals

Ship docs that feel like React / Vue / Next.js: fast navigation, clear sidebar, excellent search, versioned releases.

## Recommended stack (future)

| Choice | Rationale |
|--------|-----------|
| **VitePress** or **Astro Content** | Markdown-first, excellent DX, static output |
| Host: GitHub Pages or Cloudflare Pages | Free, CDN, fits open source |
| Source of truth | This `docs/` tree |

Do **not** invent a custom docs framework. Prefer a mature static site generator.

## Information architecture

Sidebar and routes **mirror** folders under `docs/`:

```text
/                          → docs/README.md
/getting-started/…         → docs/getting-started/
/installation/…            → docs/installation/
/concepts/…                → docs/concepts/
/guides/…                  → docs/guides/
/api/…                     → docs/api/
/examples/…                → docs/examples/
/advanced/…                → docs/advanced/
/architecture/…            → docs/architecture/
/contributing/…            → docs/contributing/
```

Use [`docs/README.md`](./README.md) as the canonical TOC until the site generates sidebar config from the filesystem.

## Content pipeline

1. Author Markdown in the monorepo.
2. Site build copies or mounts `docs/` as the content root.
3. Package deep-dives: either **deep-link** to GitHub `packages/*/docs/*.md` or copy selected pages at build time into `/packages/:name/...`.
4. Exclude `docs/superpowers/specs/` from the public nav (internal design snapshots).

## UX requirements (when building)

- Desktop: sticky sidebar + TOC on the right for long pages
- Mobile: collapsible nav
- Dark / light theme
- Copy buttons on code blocks
- “Edit this page” → GitHub blob URL
- Callouts for **scaffold** vs **stable** APIs

## Non-goals (now)

- No VitePress/Astro app in this repo yet
- No custom React docs SPA
- No CMS
