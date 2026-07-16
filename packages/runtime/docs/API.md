# API Reference — @ionicfw/runtime

## App

| Export | Description |
|---|---|
| `createApp(root, { root, hydrate? })` | Mount into a selector or Element |
| `hydrate(root, container)` | Best-effort hydrate (manifest-based selective hydrate later) |
| `AppHandle.unmount()` | Dispose effects and remove nodes |

## Rendering

| Export | Description |
|---|---|
| `h(type, props, ...children)` | Create a VNode |
| `jsx` / `jsxs` / `Fragment` | JSX automatic runtime |
| `mount(child, parent, before?)` | Low-level mount |
| `unmount(node)` | Low-level unmount |
| `renderToString(child)` | SSR HTML string |
| `renderToStream(child)` | Async generator of HTML chunks |
| `escapeHtml(str)` | HTML escape |

## Types

`VNode`, `Child`, `Component`, `Props`, `MountNode`, `AppOptions`, `AppHandle`

## Adapter

`nodeRuntimeAdapter` — `readFile` / `env` for Node.

## JSX

```json
{
  "jsx": "react-jsx",
  "jsxImportSource": "@ionicfw/runtime"
}
```

(Uses `./jsx-runtime` export.)
