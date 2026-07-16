# API: Runtime

Package: `@ionicfw/runtime` · [packages/runtime/docs/API.md](../../packages/runtime/docs/API.md)

## Exports

| API | Role |
|-----|------|
| `h` / `jsx` / `Fragment` | Create elements |
| `createApp` | Mount |
| `hydrate` | Attach to SSR HTML |
| `renderToString` / `renderToStream` | SSR helpers (basic) |
| `mount` / `unmount` | Low-level |

Depends on `@ionicfw/signals` + `@ionicfw/shared`. Never imports the compiler.
