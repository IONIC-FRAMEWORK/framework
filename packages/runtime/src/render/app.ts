import type { AppHandle, AppOptions, Child, Component, MountNode } from "../types.js";
import { mount, unmount } from "../dom/mount.js";

function resolveContainer(root: string | Element): Element {
  if (typeof root === "string") {
    const el = document.querySelector(root);
    if (!el) {
      throw new Error(`@ionicfw/runtime: root selector not found: ${root}`);
    }
    return el;
  }
  return root;
}

function resolveRoot(
  root: Child | Component | (() => Child),
): Child {
  if (typeof root === "function") {
    return (root as (props?: object) => Child)({});
  }
  return root;
}

function createHandle(node: MountNode): AppHandle {
  return {
    unmount() {
      unmount(node);
    },
  };
}

/**
 * Mount an application into a DOM container.
 * Accepts a VNode, a zero-arg render function, or a component function.
 */
export function createApp(
  root: Child | Component | (() => Child),
  options: AppOptions,
): AppHandle {
  const container = resolveContainer(options.root);
  const child = resolveRoot(root);

  if (options.hydrate) {
    return hydrateRoot(child, container);
  }

  container.textContent = "";
  const node = mount(child, container, null);
  return createHandle(node);
}

/**
 * Hydrate into an existing DOM container (best-effort without compiler manifest).
 */
export function hydrate(
  root: Child | Component | (() => Child),
  container: string | Element,
): AppHandle {
  return hydrateRoot(resolveRoot(root), resolveContainer(container));
}

function hydrateRoot(child: Child, container: Element): AppHandle {
  if (container.childNodes.length > 0) {
    container.textContent = "";
  }
  const node = mount(child, container, null);
  return createHandle(node);
}
