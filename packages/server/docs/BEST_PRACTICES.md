# Best practices — @ionicfw/server

## Prefer streaming for TTFB

Use `renderToResponse` or `streamPage` so the `<head>` and shell reach the browser before slow data fetches complete.

## Mark islands explicitly

Only mark interactive widgets with `$$ionic.client`. Keep static markup as plain server components to minimize client JS.

## Serialize only what the client needs

Use `serializeData` for small, JSON-safe payloads. Never pass secrets, functions, or full ORM rows.

## Cache idempotently

Key SSR cache entries by URL + variant (locale, auth tier). Use tags for grouped invalidation.

## Metadata on every page

Always set `title` and `description` for SEO. Add Open Graph tags for shareable routes.

## Error boundaries at page boundaries

Wrap risky async fetches with `withErrorBoundary` or component-level fallbacks so one failure does not crash the stream.

## No compiler imports

Server reads emitted modules and optional manifest JSON — never `@ionicfw/compiler`.

## Test with real async trees

Cover nested layouts, islands, and streaming chunk order in integration tests before shipping.
