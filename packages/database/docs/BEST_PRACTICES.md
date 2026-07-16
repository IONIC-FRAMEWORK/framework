# Best Practices — @ionicfw/database

1. Import only from `@ionicfw/database` — never deep-import internals.
2. Treat Phase 1 stubs as contracts; do not rely on throw messages in production.
3. Prefer zero-config conventions documented in framework architecture docs.
4. Keep new APIs tree-shakeable and dependency-light.
5. When implementing Phase 8, add tests before expanding the public surface.
