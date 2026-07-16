# Architecture — @ionicfw/router

## Responsibility

Compile an `app/` file tree into a ranked route table, then match and navigate with minimal overhead. Client-side only in this phase (no SSR).

## Pipeline

```
app/*.tsx  →  parse (file-path)  →  RouteRecord[]
                                        ↓
              match (matcher)  ←  pathname
                                        ↓
              navigate (router) → guards → middleware → history → meta
```

## Modules

| Module | Role |
|--------|------|
| `parse/file-path` | File → pattern, segments, layouts, groups, score |
| `match/matcher` | Ranked linear segment matching |
| `history/*` | Memory + browser history adapters |
| `navigation/*` | Router, redirects, guard/middleware pipeline |
| `prefetch` | Eager lazy-module loading |
| `metadata` | Title / description / Open Graph helpers |
| `create-file-router` | Zero-config discovery façade |

## Matching strategy

Routes are sorted by specificity score (static ≫ dynamic ≫ catch-all ≫ optional catch-all). Matching walks the sorted table once. A radix trie can replace the linear scan later without changing the public API.

## Boundaries

- Depends on `@ionicfw/shared` and `@ionicfw/runtime` (soft; no hard runtime render coupling yet).
- Never imports `@ionicfw/compiler`.
- Public surface is `src/index.ts` only.
