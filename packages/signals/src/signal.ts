import {
  createOwner,
  defaultEquals,
  notify,
  track,
  type EqualsFn,
  type ReactiveNode,
} from "./graph.js";
import { createRoot } from "./scope.js";
import { effect } from "./effect.js";

export type Unsubscribe = () => void;

export interface SignalOptions<T> {
  /** Custom equality. `false` = always notify on write. */
  readonly equals?: EqualsFn<T> | false;
  readonly name?: string;
}

export interface Signal<T> {
  get value(): T;
  set value(next: T);
  peek(): T;
  subscribe(listener: (value: T) => void): Unsubscribe;
}

type SignalNode<T> = ReactiveNode & {
  value: T;
  equals: EqualsFn<T> | false;
};

const SIGNAL_BRAND = Symbol.for("ionic.signal");

export function isSignal(value: unknown): value is Signal<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as { [SIGNAL_BRAND]?: boolean })[SIGNAL_BRAND] === true
  );
}

/**
 * Writable reactive cell.
 *
 * Nested signals: `signal(signal(0))` stores an inner Signal by reference.
 * Outer observers re-run only when the outer reference changes; read
 * `outer.value.value` (or track the inner signal) for fine-grained nesting.
 */
export function signal<T>(initial: T, options?: SignalOptions<T>): Signal<T> {
  const node: SignalNode<T> = {
    value: initial,
    subs: new Set(),
    equals: options?.equals === false ? false : (options?.equals ?? defaultEquals),
  };

  const api: Signal<T> = {
    get value() {
      track(node);
      return node.value;
    },
    set value(next: T) {
      const equals = node.equals;
      if (equals !== false && equals(node.value, next)) return;
      node.value = next;
      notify(node);
    },
    peek() {
      return node.value;
    },
    subscribe(listener) {
      let disposeRoot: () => void = () => {};
      createRoot((dispose) => {
        disposeRoot = dispose;
        effect(() => {
          listener(api.value);
        });
      });
      return () => disposeRoot();
    },
  };

  Object.defineProperty(api, SIGNAL_BRAND, {
    value: true,
    enumerable: false,
  });

  return api;
}
