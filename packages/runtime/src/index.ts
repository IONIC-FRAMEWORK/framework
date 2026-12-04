/**
 * @ionicfw/runtime — fine-grained reactive DOM runtime (no VDOM tree-diff cycle).
 */

export type {
  AppHandle,
  AppOptions,
  Child,
  Component,
  Disposer,
  MountNode,
  Props,
  VNode,
} from "./types.js";
export { FRAGMENT, IONIC_ELEMENT, isVNode } from "./types.js";

export { h, jsx, jsxs, Fragment, flattenChildren } from "./h.js";
export { createApp, hydrate } from "./render/app.js";
export { renderToString, renderToStringAsync, renderToStream, escapeHtml } from "./render/ssr.js";
export {
  assertSafeTagName,
  isSafeAttrName,
  sanitizeAttrValue,
  BLOCKED_URL,
} from "./render/safe-html.js";
export { mount, unmount } from "./dom/mount.js";
export type { RuntimeAdapter } from "./adapter.js";
export { nodeRuntimeAdapter } from "./adapter.js";
export { schedule, scheduleClear } from "./scheduler.js";
