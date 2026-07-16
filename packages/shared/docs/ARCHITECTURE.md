# Architecture — @ionicfw/shared

## Responsibility

Cross-cutting primitives consumed by every other package:

- Fallible returns via `Result<T, E>` (prefer over throwing for recoverable flows)
- Structured `Diagnostic` messages for CLI doctor, compiler, and AI fix pipelines
- Framework identity (`FRAMEWORK_NAME`, scope, version)
- `notImplemented()` for phase-gated stubs

## Constraints

- Zero runtime dependencies
- No Node-only APIs in public surface (keep isomorphic)
- Stable export surface — avoid breaking changes without a major bump

## Consumers

All `@ionicfw/*` packages may depend on `shared`. `shared` must never depend on them.
