# Best Practices — @ionicfw/runtime

1. Prefer function children `() => expr` for reactive text/attrs — avoid remounting whole subtrees.
2. Always set `key` on list items so reconcile can move nodes instead of recreating them.
3. Call `unmount()` / dispose to release effects — prevents leaks.
4. Pass stable style object references when the style did not change.
5. Use `batch()` from `@ionicfw/signals` when updating multiple signals that feed one view.
6. Do not import the compiler from app or runtime code.
7. For SSR, keep event handlers out of serialized props (they are skipped automatically).
