# Best Practices — @ionicfw/shared

1. Prefer `Result` for expected failures; throw only for invariant violations.
2. Always assign a stable `code` to diagnostics (`IONICxxx` or package-scoped codes).
3. Include a `hint` and at least one `fix` when the recovery path is clear.
4. Do not add runtime dependencies to this package.
5. Keep public exports intentional — re-export from `src/index.ts` only.
