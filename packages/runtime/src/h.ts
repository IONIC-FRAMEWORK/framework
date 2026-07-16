import {
  FRAGMENT,
  IONIC_ELEMENT,
  type Child,
  type Component,
  type Props,
  type VNode,
} from "./types.js";

function normalizeProps(
  type: VNode["type"],
  props: Props | null | undefined,
  ...children: Child[]
): Props {
  const next: Props = props ? { ...props } : {};
  const flat = flattenChildren(children);
  if (flat.length > 0) {
    const existing = next.children;
    if (existing !== undefined) {
      next.children = flattenChildren([existing, ...flat]);
    } else if (flat.length === 1) {
      next.children = flat[0];
    } else {
      next.children = flat;
    }
  }
  void type;
  return next;
}

export function flattenChildren(children: Child[]): Child[] {
  const out: Child[] = [];
  const stack: Child[] = [...children];
  while (stack.length) {
    const item = stack.shift()!;
    if (item === null || item === undefined || item === false || item === true) {
      continue;
    }
    if (Array.isArray(item)) {
      stack.unshift(...item);
      continue;
    }
    out.push(item);
  }
  return out;
}

export function h(
  type: string | Component | typeof FRAGMENT,
  props?: Props | null,
  ...children: Child[]
): VNode {
  const normalized = normalizeProps(type, props, ...children);
  const key = normalized.key ?? null;
  if ("key" in normalized) {
    delete normalized.key;
  }
  return {
    $$typeof: IONIC_ELEMENT,
    type,
    props: normalized,
    key,
  };
}

export function Fragment(props: { children?: Child }): VNode {
  return h(FRAGMENT, null, props.children);
}

/** JSX transform entry (automatic runtime compatible shape). */
export function jsx(
  type: string | Component | typeof FRAGMENT,
  props: Props,
  key?: string | number,
): VNode {
  const next = { ...props };
  if (key !== undefined) next.key = key;
  return h(type, next);
}

export const jsxs = jsx;
