# API Reference — @ionicfw/shared

## Result

| Export | Description |
|---|---|
| `ok(value)` | Create success result |
| `err(error)` | Create failure result |
| `isOk` / `isErr` | Type guards |
| `mapOk` / `mapErr` | Transform sides |
| `unwrap` / `unwrapOr` | Extract value |

## Diagnostics

| Export | Description |
|---|---|
| `createDiagnostic(...)` | Build a structured diagnostic |
| `Diagnostic` | `{ code, message, severity, hint?, file?, range?, fixes? }` |

## Meta

| Export | Description |
|---|---|
| `FRAMEWORK_NAME` | `"IONIC Framework"` |
| `FRAMEWORK_SCOPE` | `"@ionicfw"` |
| `CURRENT_VERSION` | Semver string |
| `PackageMeta` | Package identity type |

## Errors

| Export | Description |
|---|---|
| `IonicError` | Base error with `code` |
| `notImplemented(feature, phaseHint?)` | Throws for unfinished APIs |
