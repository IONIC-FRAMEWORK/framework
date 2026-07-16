import {
  clearDeps,
  createOwner,
  defaultEquals,
  notify,
  setActiveOwner,
  setActiveSub,
  track,
  type EqualsFn,
  type ReactiveNode,
  type Subscriber,
} from "./graph.js";
import { effect, type Unsubscribe } from "./effect.js";

export type { Unsubscribe };

export interface ComputedOptions<T> {
  readonly equals?: EqualsFn<T> | false;
  readonly name?: string;
}

export interface ComputedSignal<T> {
  readonly value: T;
  peek(): T;
  subscribe(listener: (value: T) => void): Unsubscribe;
}

type ComputedNode<T> = ReactiveNode & {
  value: T;
  dirty: boolean;
  hasValue: boolean;
  equals: EqualsFn<T> | false;
};

const COMPUTED_BRAND = Symbol.for("ionic.computed");

export function isComputed(value: unknown): value is ComputedSignal<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { [COMPUTED_BRAND]?: boolean })[COMPUTED_BRAND] === true
  );
}

/**
 * Lazy derived value. Recomputes when dirty and read, or when it has
 * downstream subscribers that need a fresh push after a dependency change.
 */
export function computed<T>(
  fn: () => T,
  options?: ComputedOptions<T>,
): ComputedSignal<T> {
  const node: ComputedNode<T> = {
    value: undefined as T,
    dirty: true,
    hasValue: false,
    subs: new Set(),
    equals: options?.equals === false ? false : (options?.equals ?? defaultEquals),
  };

  const owner = createOwner();

  const sub: Subscriber = {
    deps: new Set(),
    disposed: false,
    owner,
    priority: 0,
    lastCycle: 0,
    run() {
      if (sub.disposed) return;
      node.dirty = true;
      if (node.subs.size > 0) {
        const changed = recompute();
        if (changed) notify(node);
      }
    },
  };

  function recompute(): boolean {
    if (!node.dirty && node.hasValue) return false;

    clearDeps(sub);
    const prevSub = setActiveSub(sub);
    const prevOwner = setActiveOwner(owner);
    let next: T;
    try {
      next = fn();
    } finally {
      setActiveSub(prevSub);
      setActiveOwner(prevOwner);
    }

    const equals = node.equals;
    const changed =
      !node.hasValue || equals === false || !equals(node.value, next);

    node.value = next;
    node.dirty = false;
    node.hasValue = true;
    return changed;
  }

  const api: ComputedSignal<T> = {
    get value() {
      track(node);
      recompute();
      return node.value;
    },
    peek() {
      recompute();
      return node.value;
    },
    subscribe(listener) {
      const handle = effect(() => {
        listener(api.value);
      });
      return () => handle.dispose();
    },
  };

  Object.defineProperty(api, COMPUTED_BRAND, {
    value: true,
    enumerable: false,
  });

  owner.finalizers.push(() => {
    sub.disposed = true;
    clearDeps(sub);
    node.subs.clear();
  });

  return api;
}
