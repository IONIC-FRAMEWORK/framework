/**
 * @ionicfw/signals — fine-grained reactivity for IONIC Framework.
 *
 * Zero runtime dependencies. Pull-based dependency tracking with push notify,
 * owner-scoped lifecycles, batching, and async-aware effects.
 */

export type { Signal, SignalOptions, Unsubscribe } from "./signal.js";
export { signal, isSignal } from "./signal.js";

export type { ComputedSignal, ComputedOptions } from "./computed.js";
export { computed, isComputed } from "./computed.js";

export type { EffectHandle, EffectFn, EffectCleanup, EffectOptions } from "./effect.js";
export { effect } from "./effect.js";

export { batch, untrack, createRoot, onCleanup, onError } from "./scope.js";

export { getActiveSub, getActiveOwner } from "./graph.js";
