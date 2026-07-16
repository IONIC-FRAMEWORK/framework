import {
  clearDeps,
  createOwner,
  disposeOwner,
  flushCleanups,
  handleError,
  setActiveOwner,
  setActiveSub,
  type Subscriber,
} from "./graph.js";

export type Unsubscribe = () => void;

export interface EffectHandle {
  dispose(): void;
}

export type EffectCleanup = void | (() => void) | Promise<void | (() => void)>;
export type EffectFn = () => EffectCleanup;

export interface EffectOptions {
  readonly name?: string;
}

/**
 * Reactive side effect with sync + async support and nested owner lifecycle.
 *
 * Async: deps are tracked only before the first `await`.
 * Use `onCleanup(() => { active = false })` to ignore stale completions.
 */
export function effect(
  fn: EffectFn,
  _options?: EffectOptions,
): EffectHandle {
  let cleanup: (() => void) | undefined;
  let generation = 0;

  const owner = createOwner();

  const sub: Subscriber = {
    deps: new Set(),
    disposed: false,
    owner,
    priority: 1,
    lastCycle: 0,
    run() {
      if (sub.disposed) return;
      execute();
    },
  };

  function runCleanup(): void {
    if (!cleanup) return;
    const c = cleanup;
    cleanup = undefined;
    try {
      c();
    } catch (error) {
      handleError(error, owner);
    }
  }

  function execute(): void {
    if (sub.disposed) return;

    runCleanup();
    flushCleanups(owner);

    for (let i = owner.children.length - 1; i >= 0; i--) {
      disposeOwner(owner.children[i]!);
    }

    clearDeps(sub);
    const gen = ++generation;

    const prevSub = setActiveSub(sub);
    const prevOwner = setActiveOwner(owner);

    let result: EffectCleanup;
    try {
      result = fn();
    } catch (error) {
      setActiveSub(prevSub);
      setActiveOwner(prevOwner);
      handleError(error, owner);
      return;
    }

    setActiveSub(prevSub);
    setActiveOwner(prevOwner);

    if (isThenable(result)) {
      void result.then(
        (resolved) => {
          if (sub.disposed || gen !== generation) {
            if (typeof resolved === "function") {
              try {
                resolved();
              } catch (error) {
                handleError(error, owner);
              }
            }
            return;
          }
          if (typeof resolved === "function") cleanup = resolved;
        },
        (error: unknown) => {
          if (sub.disposed || gen !== generation) return;
          handleError(error, owner);
        },
      );
      return;
    }

    if (typeof result === "function") cleanup = result;
  }

  // Permanent teardown when owner is disposed via createRoot / parent.
  owner.finalizers.push(() => {
    if (sub.disposed) return;
    sub.disposed = true;
    generation++;
    runCleanup();
    flushCleanups(owner);
    clearDeps(sub);
  });

  execute();

  return {
    dispose() {
      if (sub.disposed) return;
      disposeOwner(owner);
    },
  };
}

function isThenable(value: unknown): value is Promise<void | (() => void)> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as Promise<unknown>).then === "function"
  );
}
