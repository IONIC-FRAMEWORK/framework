/**
 * Runtime node types — descriptors only; updates are fine-grained, not a full VDOM cycle.
 */

export type Component<P extends object = Record<string, unknown>> = (
  props: P & { children?: Child },
) => Child;

export type Child =
  | VNode
  | string
  | number
  | boolean
  | null
  | undefined
  | Child[]
  | (() => Child);

export type Props = Record<string, unknown> & {
  key?: string | number;
  children?: Child;
  ref?: (el: Element | null) => void;
  className?: string | (() => string);
  class?: string | (() => string);
  style?:
    | Record<string, string | number>
    | (() => Record<string, string | number>);
};

export const FRAGMENT = Symbol.for("ionic.fragment");
export const IONIC_ELEMENT = Symbol.for("ionic.element");

export interface VNode {
  readonly $$typeof: typeof IONIC_ELEMENT;
  readonly type: string | Component | typeof FRAGMENT;
  readonly props: Props;
  readonly key: string | number | null;
}

export function isVNode(value: unknown): value is VNode {
  return (
    typeof value === "object" &&
    value !== null &&
    (value as VNode).$$typeof === IONIC_ELEMENT
  );
}

export type Disposer = () => void;

export interface MountNode {
  readonly dom: Node | Node[];
  dispose(): void;
}

export interface AppHandle {
  unmount(): void;
}

export interface AppOptions {
  readonly root: string | Element;
  readonly hydrate?: boolean;
}
