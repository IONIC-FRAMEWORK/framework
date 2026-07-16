/**
 * Reactive graph kernel for IONIC Signals.
 *
 * Model (pull tracking + push notify):
 * - While a Subscriber is active, reading a Signal/Computed calls `track`
 *   which registers a bidirectional edge (node ↔ subscriber).
 * - Writing a Signal calls `notify`, which enqueues subscribers and flushes
 *   them in priority order (computeds before effects) within a single cycle.
 * - Cycle dedupe prevents an effect from running twice when both a signal
 *   and a computed queue it in the same flush.
 * - `batch()` holds the flush until the outermost batch ends.
 *
 * Ownership:
 * - Owner trees scope nested work.
 * - `cleanups` = ephemeral hooks flushed when an effect re-runs.
 * - `finalizers` = permanent teardown (only on disposeOwner).
 */

export type EqualsFn<T> = (a: T, b: T) => boolean;

export interface ReactiveNode {
  readonly subs: Set<Subscriber>;
}

export interface Subscriber {
  run(): void;
  readonly deps: Set<ReactiveNode>;
  disposed: boolean;
  owner: Owner | null;
  /** 0 = computed, 1 = effect — lower runs first */
  priority: number;
  /** Last flush cycle this subscriber executed in */
  lastCycle: number;
}

export interface Owner {
  parent: Owner | null;
  children: Owner[];
  cleanups: Array<() => void>;
  finalizers: Array<() => void>;
  disposed: boolean;
  errorHandler: ((error: unknown) => void) | null;
}

let activeSub: Subscriber | null = null;
let activeOwner: Owner | null = null;
let batchDepth = 0;
let flushCycle = 0;
let flushing = false;
const pending = new Set<Subscriber>();

export function getActiveSub(): Subscriber | null {
  return activeSub;
}

export function getActiveOwner(): Owner | null {
  return activeOwner;
}

export function setActiveSub(sub: Subscriber | null): Subscriber | null {
  const prev = activeSub;
  activeSub = sub;
  return prev;
}

export function setActiveOwner(owner: Owner | null): Owner | null {
  const prev = activeOwner;
  activeOwner = owner;
  return prev;
}

export function createOwner(parent: Owner | null = activeOwner): Owner {
  const owner: Owner = {
    parent,
    children: [],
    cleanups: [],
    finalizers: [],
    disposed: false,
    errorHandler: parent?.errorHandler ?? null,
  };
  if (parent && !parent.disposed) {
    parent.children.push(owner);
  }
  return owner;
}

export function track(node: ReactiveNode): void {
  const sub = activeSub;
  if (!sub || sub.disposed) return;
  node.subs.add(sub);
  sub.deps.add(node);
}

function flushPending(): void {
  if (flushing) return;
  flushing = true;
  const cycle = ++flushCycle;
  try {
    while (pending.size > 0) {
      const queue = [...pending].sort((a, b) => a.priority - b.priority);
      pending.clear();
      for (let i = 0; i < queue.length; i++) {
        const sub = queue[i]!;
        if (sub.disposed) continue;
        if (sub.lastCycle === cycle) continue;
        sub.lastCycle = cycle;
        runSafe(sub);
      }
    }
  } finally {
    flushing = false;
  }
}

export function notify(node: ReactiveNode): void {
  if (node.subs.size === 0) return;
  for (const sub of node.subs) {
    if (!sub.disposed) pending.add(sub);
  }
  if (batchDepth === 0) flushPending();
}

export function startBatch(): void {
  batchDepth++;
}

export function endBatch(): void {
  if (batchDepth === 0) return;
  batchDepth--;
  if (batchDepth > 0) return;
  flushPending();
}

export function clearDeps(sub: Subscriber): void {
  for (const dep of sub.deps) {
    dep.subs.delete(sub);
  }
  sub.deps.clear();
}

export function runSafe(sub: Subscriber): void {
  try {
    sub.run();
  } catch (error) {
    handleError(error, sub.owner);
  }
}

export function handleError(error: unknown, owner: Owner | null): void {
  let current = owner ?? activeOwner;
  while (current) {
    if (current.errorHandler) {
      current.errorHandler(error);
      return;
    }
    current = current.parent;
  }
  throw error;
}

export function flushCleanups(owner: Owner): void {
  const hooks = owner.cleanups.splice(0);
  for (let i = hooks.length - 1; i >= 0; i--) {
    try {
      hooks[i]!();
    } catch (error) {
      handleError(error, owner.parent);
    }
  }
}

export function disposeOwner(owner: Owner): void {
  if (owner.disposed) return;
  owner.disposed = true;

  for (let i = owner.children.length - 1; i >= 0; i--) {
    disposeOwner(owner.children[i]!);
  }
  owner.children.length = 0;

  flushCleanups(owner);

  for (let i = owner.finalizers.length - 1; i >= 0; i--) {
    try {
      owner.finalizers[i]!();
    } catch (error) {
      handleError(error, owner.parent);
    }
  }
  owner.finalizers.length = 0;

  if (owner.parent) {
    const siblings = owner.parent.children;
    const idx = siblings.indexOf(owner);
    if (idx !== -1) siblings.splice(idx, 1);
  }
}

export function defaultEquals<T>(a: T, b: T): boolean {
  return Object.is(a, b);
}
