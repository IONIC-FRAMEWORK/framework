# Documentation search plan

**Status:** Plan only — no search index shipped yet.

## Goals

- Instant, typo-tolerant search across guides, concepts, API summaries, and examples
- Rank headings and titles above body text
- Exclude internal specs and draft noise

## Phase A — Client-side full text (default)

After the static site builds:

1. Index HTML/Markdown output with **Pagefind** or **Orama**
2. Ship a small search UI in the docs header
3. Works offline on the built site; no backend required

**Include:** `getting-started`, `installation`, `concepts`, `guides`, `api`, `examples`, `advanced`, `architecture` (public), `contributing`

**Exclude:** `docs/superpowers/specs/`, agent transcripts, lockfiles, `node_modules`

## Phase B — Hosted DocSearch (optional)

If traffic grows:

- Algolia DocSearch (free for open source) or Typesense Cloud
- Same crawler rules as Phase A
- Keep Phase A as fallback for air-gapped / mirror builds

## Indexing rules

| Field | Weight |
|-------|--------|
| Page title (`h1`) | Highest |
| Headings (`h2`–`h3`) | High |
| Code fences | Medium (tokenize identifiers) |
| Body prose | Baseline |

Strip frontmatter-only pages. Prefer one result per page with section anchors.

## Privacy

- No analytics required for Phase A
- If using Algolia, document the crawler and do not index private email / secrets examples with real keys
