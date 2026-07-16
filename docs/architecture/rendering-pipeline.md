# Rendering pipeline

End-to-end path from TSX source to updated DOM. IONIC does **not** use a virtual DOM.

## Pipeline

```text
TSX / TS source
        │
        ▼
  compiler.parse
        │
        ▼
  IrNode tree
    - component / element / text / static
    - signal_read / signal_write / computed / effect
    - island / fragment / expression
        │
        ▼
  compiler.optimize
    - tree-shake, DCE
    - staticOptimization (hoist pure subtrees)
    - partialHydration (mark islands / interactive boundaries)
        │
        ▼
  compiler.emit
    ├── ssr     → calls into runtime SSR helpers / HTML stream
    ├── client  → hydration entry + Signal bindings by hydrate id
    ├── island  → separate chunks for interactive regions
    └── static  → prerenderable HTML when route is data-free
        │
        ▼
  Browser
    - parse HTML
    - selective hydrate: only islands + evented / signal-bound nodes
    - Signal notifications → surgical DOM updates
```

## Hydration IDs

Emitted markup carries stable identifiers (for example `data-ionic-hid="…"`).  
`AppManifest.hydration.nodes` maps those IDs to binding kinds: `text`, `attr`, `event`, `island`.

## Update model

| Event | Mechanism |
|---|---|
| Signal write | Notify subscribers; update bound DOM nodes only |
| Effect | Re-run side effects; dispose previous cleanup |
| Island mount | Load island chunk; hydrate local Signals |
| Navigate | Soft-nav: mount new page module; dispose previous page effects |

## Non-goals

- React-compatible reconciler or concurrent VDOM  
- Full-document client re-render on every state change  
- Requiring Context providers for ordinary local UI state  

## Relationship to packages

| Stage | Package |
|---|---|
| Parse / IR / optimize / emit | `@ionicfw/compiler` |
| Signal primitives | `@ionicfw/signals` |
| Mount / hydrate / SSR | `@ionicfw/runtime` |
| Theme / motion helpers | `@ionicfw/ui` (optional) |

Related: [reactivity.md](./reactivity.md), [compiler-ir.md](./compiler-ir.md), [runtime.md](./runtime.md), [MASTER.md](./MASTER.md).
