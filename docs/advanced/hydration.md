# Advanced: Hydration

SSR emits HTML plus a **hydration manifest** (`data-ionic-hydrate`, islands). The client binds Signals only where needed — not a full VDOM rehydrate.

- Server: `@ionicfw/server` markers + `window.__IONIC__` bootstrap
- Client: `hydrate` / future selective hydrate from `AppManifest`

See [architecture/rendering-pipeline.md](../architecture/rendering-pipeline.md) and [runtime-lifecycle.md](../architecture/runtime-lifecycle.md).

## Best practice

Mark only interactive widgets as islands (`$$ionic.client`) to minimize JS.
