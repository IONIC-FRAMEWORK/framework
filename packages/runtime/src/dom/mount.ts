import { effect } from "@ionicfw/signals";
import {
  FRAGMENT,
  isVNode,
  type Child,
  type Component,
  type Disposer,
  type MountNode,
  type VNode,
} from "../types.js";
import { flattenChildren } from "../h.js";
import { applyProps } from "./props.js";
import {
  childrenOfVNode,
  insertNodes,
  reconcileChildren,
  removeNodes,
  type ChildSlot,
} from "./reconcile.js";

function createTextMount(value: string): MountNode {
  const node = document.createTextNode(value);
  return {
    dom: node,
    dispose() {},
  };
}

function setTextMount(node: MountNode, value: string): void {
  const dom = node.dom;
  const text = (Array.isArray(dom) ? dom[0] : dom) as Text;
  if (text && text.nodeType === 3 && text.data !== value) {
    text.data = value;
  }
}

function isPrimitiveChild(value: Child): value is string | number {
  return typeof value === "string" || typeof value === "number";
}

/**
 * Reactive expression between markers — used for inline function children
 * that may return elements, not only text.
 */
function mountReactiveChild(getter: () => Child, parent: Node): MountNode {
  const start = document.createComment("ionic");
  const end = document.createComment("/ionic");
  parent.appendChild(start);
  parent.appendChild(end);

  let current: MountNode | null = null;

  const handle = effect(() => {
    const next = getter();
    if (current) {
      current.dispose();
      removeNodes(current.dom);
      current = null;
    }
    current = mount(next, parent, end);
  });

  return {
    get dom(): Node[] {
      const mid = current
        ? Array.isArray(current.dom)
          ? current.dom
          : [current.dom]
        : [];
      return [start, ...mid, end];
    },
    dispose() {
      handle.dispose();
      if (current) {
        current.dispose();
        removeNodes(current.dom);
        current = null;
      }
      removeNodes([start, end]);
    },
  };
}

function bindFunctionChildren(
  el: Element,
  getter: () => Child,
  disposers: Disposer[],
): { getSlots: () => ChildSlot[] } {
  let slots: ChildSlot[] = [];
  const mountChild = (child: Child): MountNode => mount(child, el, null);

  const handle = effect(() => {
    const value = getter();

    // Fast path: single primitive → update text node in place (no remount).
    if (isPrimitiveChild(value) || value === null || value === undefined || typeof value === "boolean") {
      const text =
        value === null || value === undefined || typeof value === "boolean"
          ? ""
          : String(value);
      if (
        slots.length === 1 &&
        !Array.isArray(slots[0]!.node.dom) &&
        (slots[0]!.node.dom as Node).nodeType === 3
      ) {
        setTextMount(slots[0]!.node, text);
        return;
      }
      for (let i = 0; i < slots.length; i++) {
        slots[i]!.node.dispose();
        removeNodes(slots[i]!.node.dom);
      }
      const node = createTextMount(text);
      el.appendChild(node.dom as Text);
      slots = [{ key: null, node }];
      return;
    }

    const list = flattenChildren([value]);
    slots = reconcileChildren(el, slots, list, mountChild);
  });

  disposers.push(() => handle.dispose());
  return { getSlots: () => slots };
}

function mountElement(vnode: VNode): MountNode {
  if (typeof vnode.type !== "string") {
    throw new Error("@ionicfw/runtime: expected host element type");
  }

  const el = document.createElement(vnode.type);
  const disposers: Disposer[] = [];
  disposers.push(applyProps(el, vnode.props as Record<string, unknown>));

  const ref = vnode.props.ref;
  if (typeof ref === "function") {
    ref(el);
    disposers.push(() => ref(null));
  }

  let getSlots: () => ChildSlot[] = () => [];
  const rawChildren = vnode.props.children;

  if (typeof rawChildren === "function") {
    ({ getSlots } = bindFunctionChildren(el, rawChildren as () => Child, disposers));
  } else {
    let slots: ChildSlot[] = reconcileChildren(
      el,
      [],
      childrenOfVNode(vnode),
      (child) => mount(child, el, null),
    );
    getSlots = () => slots;
    disposers.push(() => {
      for (const slot of slots) slot.node.dispose();
      slots = [];
    });
  }

  return {
    dom: el,
    dispose() {
      for (let i = disposers.length - 1; i >= 0; i--) disposers[i]!();
      for (const slot of getSlots()) slot.node.dispose();
    },
  };
}

function mountFragment(vnode: VNode, parent: Node): MountNode {
  let slots: ChildSlot[] = [];
  const disposers: Disposer[] = [];
  const mountChild = (child: Child): MountNode => mount(child, parent, null);
  const rawChildren = vnode.props.children;

  if (typeof rawChildren === "function") {
    const handle = effect(() => {
      slots = reconcileChildren(
        parent,
        slots,
        flattenChildren([(rawChildren as () => Child)()]),
        mountChild,
      );
    });
    disposers.push(() => handle.dispose());
  } else {
    slots = reconcileChildren(parent, [], childrenOfVNode(vnode), mountChild);
  }

  return {
    get dom(): Node[] {
      return slots.flatMap((s) =>
        Array.isArray(s.node.dom) ? s.node.dom : [s.node.dom],
      );
    },
    dispose() {
      for (const d of disposers) d();
      for (const slot of slots) slot.node.dispose();
      slots = [];
    },
  };
}

function mountComponent(vnode: VNode, parent: Node): MountNode {
  const Comp = vnode.type as Component;
  return mount(Comp(vnode.props as never), parent, null);
}

export function mount(
  child: Child,
  parent: Node,
  before: Node | null = null,
): MountNode {
  if (child === null || child === undefined || child === false || child === true) {
    const comment = document.createComment("");
    parent.insertBefore(comment, before);
    return { dom: comment, dispose() {} };
  }

  if (typeof child === "function") {
    const node = mountReactiveChild(child, parent);
    insertNodes(parent, node.dom, before);
    return node;
  }

  if (typeof child === "string" || typeof child === "number") {
    const node = createTextMount(String(child));
    insertNodes(parent, node.dom, before);
    return node;
  }

  if (Array.isArray(child)) {
    let slots: ChildSlot[] = reconcileChildren(parent, [], child, (c) =>
      mount(c, parent, null),
    );
    insertNodes(
      parent,
      slots.flatMap((s) =>
        Array.isArray(s.node.dom) ? s.node.dom : [s.node.dom],
      ),
      before,
    );
    return {
      get dom(): Node[] {
        return slots.flatMap((s) =>
          Array.isArray(s.node.dom) ? s.node.dom : [s.node.dom],
        );
      },
      dispose() {
        for (const slot of slots) slot.node.dispose();
        slots = [];
      },
    };
  }

  if (!isVNode(child)) {
    const node = createTextMount(String(child));
    insertNodes(parent, node.dom, before);
    return node;
  }

  const vnode = child;

  if (vnode.type === FRAGMENT) {
    const node = mountFragment(vnode, parent);
    insertNodes(parent, node.dom, before);
    return node;
  }

  if (typeof vnode.type === "function") {
    const node = mountComponent(vnode, parent);
    insertNodes(parent, node.dom, before);
    return node;
  }

  const node = mountElement(vnode);
  insertNodes(parent, node.dom, before);
  return node;
}

export function unmount(node: MountNode): void {
  node.dispose();
  removeNodes(node.dom);
}
