# Best Practices — @ionicfw/signals

1. Prefer `.value` reads inside `effect` / `computed` for tracking; use `.peek()` or `untrack` when you must read without subscribing.
2. Always `dispose()` effects you create outside `createRoot`, or wrap them in `createRoot`.
3. For async effects, guard post-`await` work with `onCleanup` + an `active` flag.
4. Use `batch()` when updating multiple signals that feed the same view.
5. Custom `equals` for structural data — default is `Object.is`.
6. Nested signals: track the inner cell deliberately; do not expect outer-only observers to see inner writes unless they read `.value.value`.
7. Do not add runtime dependencies to this package.
