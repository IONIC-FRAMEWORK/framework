# API Reference — @ionicfw/signals

## signal

```ts
signal<T>(initial: T, options?: { equals?: false | ((a: T, b: T) => boolean) }): Signal<T>
```

| Member | Description |
|---|---|
| `.value` | Reactive get/set |
| `.peek()` | Non-tracking read |
| `.subscribe(fn)` | Imperative subscription |

`isSignal(value)` — brand check.

## computed

```ts
computed<T>(fn: () => T, options?: { equals?: ... }): ComputedSignal<T>
```

Lazy. Recomputes when dirty and read, or when downstream subscribers need a push.

`isComputed(value)` — brand check.

## effect

```ts
effect(fn: () => void | (() => void) | Promise<...>): EffectHandle
```

Returns `{ dispose() }`. Sync cleanup via returned function; async supported with `onCleanup` stale guards.

## batch / untrack

```ts
batch(() => { /* multiple writes */ })
untrack(() => signal.peek-like reads without tracking)
```

## Lifecycle

```ts
createRoot((dispose) => { /* nested work */; return dispose })
onCleanup(() => { /* teardown */ })
onError((err) => { /* handle */ })
```
