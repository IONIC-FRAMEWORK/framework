import type { Child, MountNode, VNode } from "../types.js";
import { isVNode } from "../types.js";
import { flattenChildren } from "../h.js";

export interface ChildSlot {
  key: string | number | null;
  node: MountNode;
}

function asArray(dom: Node | Node[]): Node[] {
  return Array.isArray(dom) ? dom : [dom];
}

export function firstDom(node: MountNode): Node | null {
  const dom = node.dom;
  if (Array.isArray(dom)) return dom[0] ?? null;
  return dom;
}

export function insertNodes(
  parent: Node,
  dom: Node | Node[],
  before: Node | null,
): void {
  const nodes = asArray(dom);
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]!;
    // Already in the correct position — skip the DOM move (cheap win on reorder).
    if (n.parentNode === parent && n.nextSibling === before) continue;
    parent.insertBefore(n, before);
  }
}

export function removeNodes(dom: Node | Node[]): void {
  const nodes = asArray(dom);
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]!;
    n.parentNode?.removeChild(n);
  }
}

/**
 * Keyed list reconciliation.
 * Reuses mount nodes with matching keys, disposes the rest, then fixes DOM order.
 */
export function reconcileChildren(
  parent: Node,
  previous: ChildSlot[],
  nextChildren: Child[],
  mountChild: (child: Child) => MountNode,
): ChildSlot[] {
  const flat = flattenChildren(nextChildren);
  const nextSlots: ChildSlot[] = new Array(flat.length);
  const oldByKey = new Map<string | number, ChildSlot>();
  const used = new Set<MountNode>();

  for (let i = 0; i < previous.length; i++) {
    const slot = previous[i]!;
    if (slot.key !== null) oldByKey.set(slot.key, slot);
  }

  for (let i = 0; i < flat.length; i++) {
    const child = flat[i]!;
    const key = isVNode(child) ? child.key : null;

    let reused: ChildSlot | undefined;
    if (key !== null && oldByKey.has(key)) {
      reused = oldByKey.get(key);
    } else if (
      key === null &&
      previous[i] &&
      previous[i]!.key === null &&
      !used.has(previous[i]!.node)
    ) {
      reused = previous[i];
    }

    if (reused) {
      used.add(reused.node);
      nextSlots[i] = { key, node: reused.node };
    } else {
      nextSlots[i] = { key, node: mountChild(child) };
    }
  }

  for (let i = 0; i < previous.length; i++) {
    const slot = previous[i]!;
    if (!used.has(slot.node)) {
      slot.node.dispose();
      removeNodes(slot.node.dom);
    }
  }

  let nextSibling: Node | null = null;
  for (let i = nextSlots.length - 1; i >= 0; i--) {
    const slot = nextSlots[i]!;
    insertNodes(parent, slot.node.dom, nextSibling);
    nextSibling = firstDom(slot.node);
  }

  return nextSlots;
}

export function childrenOfVNode(vnode: VNode): Child[] {
  const c = vnode.props.children;
  if (c === undefined) return [];
  return flattenChildren([c]);
}
