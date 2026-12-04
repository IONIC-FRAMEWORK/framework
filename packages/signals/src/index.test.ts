import { describe, expect, it, vi } from "vitest";
import {
  batch,
  computed,
  createRoot,
  effect,
  isComputed,
  isSignal,
  onCleanup,
  onError,
  signal,
  untrack,
} from "./index.js";

describe("signal", () => {
  it("reads and writes", () => {
    const count = signal(0);
    expect(count.value).toBe(0);
    count.value++;
    expect(count.value).toBe(1);
  });

  it("skips notify when equals says unchanged", () => {
    const count = signal(1);
    let runs = 0;
    effect(() => {
      void count.value;
      runs++;
    });
    count.value = 1;
    expect(runs).toBe(1);
  });

  it("always notifies when equals is false", () => {
    const box = signal({ n: 1 }, { equals: false });
    let runs = 0;
    effect(() => {
      void box.value;
      runs++;
    });
    // eslint-disable-next-line no-self-assign
    box.value = box.value;
    expect(runs).toBe(2);
  });

  it("peek does not track", () => {
    const count = signal(0);
    let runs = 0;
    effect(() => {
      count.peek();
      runs++;
    });
    count.value = 1;
    expect(runs).toBe(1);
  });

  it("subscribe / unsubscribe", () => {
    const count = signal(0);
    const seen: number[] = [];
    const stop = count.subscribe((v) => seen.push(v));
    count.value = 1;
    stop();
    count.value = 2;
    expect(seen).toEqual([0, 1]);
  });

  it("isSignal brand", () => {
    expect(isSignal(signal(1))).toBe(true);
    expect(isSignal({})).toBe(false);
  });

  it("supports nested signal references", () => {
    const inner = signal(10);
    const outer = signal(inner);
    let seen = 0;
    effect(() => {
      seen = outer.value.value;
    });
    expect(seen).toBe(10);
    inner.value = 20;
    expect(seen).toBe(20);
    const other = signal(99);
    outer.value = other;
    expect(seen).toBe(99);
  });
});

describe("computed", () => {
  it("caches until dependency changes", () => {
    const n = signal(2);
    let runs = 0;
    const doubled = computed(() => {
      runs++;
      return n.value * 2;
    });
    expect(doubled.value).toBe(4);
    expect(doubled.value).toBe(4);
    expect(runs).toBe(1);
    n.value = 3;
    expect(doubled.value).toBe(6);
    expect(runs).toBe(2);
  });

  it("isComputed brand", () => {
    expect(isComputed(computed(() => 1))).toBe(true);
  });

  it("avoids stale computed glitches in diamond deps", () => {
    const n = signal(0);
    const doubled = computed(() => n.value * 2);
    const seen: Array<[number, number]> = [];
    effect(() => {
      seen.push([n.value, doubled.value]);
    });
    n.value = 1;
    expect(seen).toEqual([
      [0, 0],
      [1, 2],
    ]);
  });

  it("chains through other computeds", () => {
    const n = signal(1);
    const a = computed(() => n.value + 1);
    const b = computed(() => a.value * 10);
    expect(b.value).toBe(20);
    n.value = 2;
    expect(b.value).toBe(30);
  });
});

describe("effect", () => {
  it("re-runs on dependency change and cleans up", () => {
    const n = signal(0);
    const cleanups: number[] = [];
    const handle = effect(() => {
      const current = n.value;
      return () => cleanups.push(current);
    });
    n.value = 1;
    handle.dispose();
    expect(cleanups).toEqual([0, 1]);
  });

  it("supports async effects with onCleanup stale guards", async () => {
    const id = signal(1);
    const finished: number[] = [];
    effect(async () => {
      const current = id.value;
      let active = true;
      onCleanup(() => {
        active = false;
      });
      await Promise.resolve();
      if (!active) return;
      finished.push(current);
    });
    id.value = 2;
    id.value = 3;
    await Promise.resolve();
    await Promise.resolve();
    expect(finished).toEqual([3]);
  });
});

describe("batch", () => {
  it("coalesces writes", () => {
    const a = signal(0);
    let runs = 0;
    effect(() => {
      void a.value;
      runs++;
    });
    batch(() => {
      a.value = 1;
      a.value = 2;
      a.value = 3;
    });
    expect(runs).toBe(2);
    expect(a.value).toBe(3);
  });

  it("returns the callback value", () => {
    expect(batch(() => 42)).toBe(42);
  });
});

describe("untrack", () => {
  it("avoids dependency registration", () => {
    const a = signal(0);
    const b = signal(0);
    let runs = 0;
    effect(() => {
      void a.value;
      untrack(() => {
        void b.value;
      });
      runs++;
    });
    b.value = 1;
    expect(runs).toBe(1);
    a.value = 1;
    expect(runs).toBe(2);
  });
});

describe("lifecycle / ownership", () => {
  it("createRoot disposes nested effects", () => {
    const n = signal(0);
    let runs = 0;
    const dispose = createRoot((stop) => {
      effect(() => {
        void n.value;
        runs++;
      });
      return stop;
    });
    expect(runs).toBe(1);
    n.value = 1;
    expect(runs).toBe(2);
    dispose();
    n.value = 2;
    expect(runs).toBe(2);
  });

  it("onCleanup runs on dispose", () => {
    const calls: string[] = [];
    const dispose = createRoot((stop) => {
      onCleanup(() => calls.push("root"));
      effect(() => {
        onCleanup(() => calls.push("effect"));
      });
      return stop;
    });
    dispose();
    expect(calls).toContain("effect");
    expect(calls).toContain("root");
  });

  it("onError handles effect errors", () => {
    const errors: unknown[] = [];
    createRoot(() => {
      onError((e) => errors.push(e));
      effect(() => {
        throw new Error("boom");
      });
    });
    expect(errors).toHaveLength(1);
    expect(String(errors[0])).toContain("boom");
  });

  it("nested effects dispose with parent", () => {
    const n = signal(0);
    let childRuns = 0;
    const handle = effect(() => {
      void n.value;
      effect(() => {
        childRuns++;
      });
    });
    expect(childRuns).toBe(1);
    n.value = 1;
    // parent re-run disposes previous child and creates a new one
    expect(childRuns).toBe(2);
    handle.dispose();
    n.value = 2;
    expect(childRuns).toBe(2);
  });
});

describe("memory leak prevention", () => {
  it("clears dependency links on dispose", () => {
    const n = signal(0);
    let runs = 0;
    const handle = effect(() => {
      void n.value;
      runs++;
    });
    handle.dispose();
    const before = runs;
    n.value = 99;
    expect(runs).toBe(before);
  });

  it("does not retain listeners after subscribe stop", () => {
    const n = signal(0);
    const spy = vi.fn();
    const stop = n.subscribe(spy);
    stop();
    n.value = 1;
    // initial invocation only
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
