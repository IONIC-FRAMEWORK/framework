import {
  createOwner,
  disposeOwner,
  endBatch,
  getActiveOwner,
  setActiveOwner,
  setActiveSub,
  startBatch,
} from "./graph.js";

/**
 * Run `fn` with a fresh Owner. Nested effects/computeds/`onCleanup` callbacks
 * registered inside are disposed together when `dispose` is called.
 */
export function createRoot<T>(fn: (dispose: () => void) => T): T {
  const owner = createOwner(null);
  const dispose = () => disposeOwner(owner);
  const prev = setActiveOwner(owner);
  try {
    return fn(dispose);
  } finally {
    setActiveOwner(prev);
  }
}

/**
 * Register a cleanup callback on the current Owner.
 * Throws if called outside a reactive owner (effect / createRoot).
 */
export function onCleanup(fn: () => void): void {
  const owner = getActiveOwner();
  if (!owner || owner.disposed) {
    throw new Error(
      "@ionicfw/signals: onCleanup() requires an active owner (effect or createRoot)",
    );
  }
  owner.cleanups.push(fn);
}

/**
 * Register an error handler on the current Owner. Bubbles from children.
 */
export function onError(fn: (error: unknown) => void): void {
  const owner = getActiveOwner();
  if (!owner || owner.disposed) {
    throw new Error(
      "@ionicfw/signals: onError() requires an active owner (effect or createRoot)",
    );
  }
  owner.errorHandler = fn;
}

/**
 * Coalesce signal writes: subscribers run once when the outermost batch ends.
 */
export function batch<T>(fn: () => T): T {
  startBatch();
  try {
    return fn();
  } finally {
    endBatch();
  }
}

/**
 * Run `fn` without registering reactive dependencies on the active subscriber.
 */
export function untrack<T>(fn: () => T): T {
  const prev = setActiveSub(null);
  try {
    return fn();
  } finally {
    setActiveSub(prev);
  }
}
