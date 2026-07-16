# Examples — @ionicfw/signals

## Counter

```ts
import { signal, effect, computed } from "@ionicfw/signals"

const count = signal(0)
const doubled = computed(() => count.value * 2)

effect(() => {
  console.log(count.value, doubled.value)
})

count.value++
```

## Batching

```ts
import { batch, signal, effect } from "@ionicfw/signals"

const x = signal(0)
const y = signal(0)
effect(() => console.log(x.value, y.value))

batch(() => {
  x.value = 1
  y.value = 2
}) // effect runs once
```

## Async effect

```ts
import { effect, onCleanup, signal } from "@ionicfw/signals"

const id = signal("a")

effect(async () => {
  const current = id.value
  let active = true
  onCleanup(() => { active = false })
  const data = await fetch(`/api/${current}`).then(r => r.json())
  if (!active) return
  console.log(data)
})
```

## Nested signals

```ts
const inner = signal(1)
const outer = signal(inner)

effect(() => {
  console.log(outer.value.value)
})

inner.value = 2          // fine-grained
outer.value = signal(9)  // reference change
```

## createRoot

```ts
import { createRoot, effect, signal, onCleanup } from "@ionicfw/signals"

const dispose = createRoot((stop) => {
  const n = signal(0)
  effect(() => {
    console.log(n.value)
    onCleanup(() => console.log("bye"))
  })
  return stop
})

dispose()
```
