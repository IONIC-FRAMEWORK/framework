# Package boundaries

Allowed dependencies are enforced by [`scripts/verify-phase1.mjs`](../../scripts/verify-phase1.mjs) and [architecture/dependency-graph.md](../architecture/dependency-graph.md).

## Hard rules

1. **No cycles**
2. **Compiler never imports runtime** (bridge = IR + AppManifest)
3. **`signals` / `shared`** have zero `@ionicfw/*` deps
4. Apps import published entrypoints only

## Matrix

See [architecture/packages.md](../architecture/packages.md).
