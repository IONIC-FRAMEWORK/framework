# Architecture — @ionicfw/runtime

## Responsibility

Mount components to the DOM, bind Signal-driven updates, reconcile keyed child lists, and serialize trees for SSR.

## Design

| Concern | Approach |
|---|---|
| Component tree | Hyperscript `h()` / JSX runtime descriptors (`VNode`) |
| Updates | Fine-grained Signals + effects — **no full-tree VDOM diff** |
| Text / attrs | In-place patch when getters re-run |
| Dynamic lists | Keyed `reconcileChildren` (move / reuse / dispose) |
| Memory | Dispose trees on unmount; skip redundant DOM writes |
| SSR | Recursive HTML serializer (`renderToString` / `renderToStream`) |

## Layout

```text
src/
  h.ts              # h, jsx, Fragment
  types.ts
  dom/
    mount.ts        # mount / unmount
    props.ts        # attrs, events, reactive binds
    reconcile.ts    # keyed children
  render/
    app.ts          # createApp, hydrate
    ssr.ts
  scheduler.ts      # microtask coalesce helper
  adapter.ts
```

## Boundaries

- Depends on `@ionicfw/signals`, `@ionicfw/shared`
- Never imports `@ionicfw/compiler` — communicates via emitted modules + AppManifest later
- Router is out of scope for this package

## Performance notes

- Notify snapshots subscriber sets (signals) to avoid re-entrancy loops
- Skip `insertBefore` when a node is already in position
- Style updates use object reference equality (prefer stable style objects)
- Primitive function children update `Text` nodes in place
