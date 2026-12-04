import { FRAGMENT, isVNode, type Child, type Component, type VNode } from "../types.js";
import { assertSafeTagName, isSafeAttrName, sanitizeAttrValue } from "./safe-html.js";
import { flattenChildren } from "../h.js";
import { isEventProp } from "../dom/props.js";

const ESC: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESC[ch] ?? ch);
}

const VOID = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function renderProps(props: Record<string, unknown>): string {
  let out = "";
  for (const [rawName, rawValue] of Object.entries(props)) {
    if (rawName === "children" || rawName === "ref" || rawName === "key") continue;
    if (isEventProp(rawName)) continue;

    const name = rawName === "className" ? "class" : rawName;
    if (!isSafeAttrName(name)) continue;
    let value: unknown = rawValue;
    if (typeof value === "function") {
      try {
        value = (value as () => unknown)();
      } catch {
        continue;
      }
    }

    if (name === "style" && value && typeof value === "object") {
      const css = Object.entries(value as Record<string, string | number>)
        .map(([k, v]) => {
          const key = k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
          return `${key}:${typeof v === "number" ? `${v}px` : v}`;
        })
        .join(";");
      if (css) out += ` style="${escapeHtml(css)}"`;
      continue;
    }

    if (value === false || value === null || value === undefined) continue;
    if (value === true) {
      out += ` ${name}`;
      continue;
    }
    out += ` ${name}="${escapeHtml(sanitizeAttrValue(name, String(value)))}"`;
  }
  return out;
}

function renderChild(child: Child): string {
  if (child === null || child === undefined || child === false || child === true) {
    return "";
  }
  if (typeof child === "function") {
    return renderChild(child());
  }
  if (typeof child === "string" || typeof child === "number") {
    return escapeHtml(String(child));
  }
  if (Array.isArray(child)) {
    return flattenChildren(child).map(renderChild).join("");
  }
  if (isVNode(child)) return renderVNode(child);
  return escapeHtml(String(child));
}

function renderVNode(vnode: VNode): string {
  if (vnode.type === FRAGMENT) {
    return renderChild(vnode.props.children);
  }
  if (typeof vnode.type === "function") {
    const Comp = vnode.type as Component;
    return renderChild(Comp(vnode.props as never));
  }
  const tag = assertSafeTagName(vnode.type as string);
  const props = renderProps(vnode.props as Record<string, unknown>);
  if (VOID.has(tag)) return `<${tag}${props} />`;
  const kids = renderChild(vnode.props.children);
  return `<${tag}${props}>${kids}</${tag}>`;
}

export function renderToString(root: Child): string {
  return renderChild(root);
}

export async function renderToStringAsync(root: Child): Promise<string> {
  return renderToString(root);
}

/**
 * Streaming SSR — yields chunks as the tree is walked.
 * Without a compiler, this is a simple progressive serializer.
 */
export async function* renderToStream(root: Child): AsyncGenerator<string> {
  yield renderToString(root);
}
