import { effect } from "@ionicfw/signals";
import { sanitizeAttrValue } from "../render/safe-html.js";
import type { Disposer } from "../types.js";

export function isEventProp(name: string): boolean {
  return (
    name.length >= 3 &&
    name.startsWith("on") &&
    name.charCodeAt(2) >= 65 &&
    name.charCodeAt(2) <= 90
  );
}

export function eventName(prop: string): string {
  return prop.slice(2).toLowerCase();
}

function setDomStyle(el: HTMLElement, style: Record<string, string | number>): void {
  for (const [k, v] of Object.entries(style)) {
    const cssKey = k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
    el.style.setProperty(cssKey, typeof v === "number" ? `${String(v)}px` : String(v));
  }
}

function bind(disposers: Disposer[], value: unknown, apply: (v: unknown) => void): void {
  if (typeof value === "function") {
    const handle = effect(() => {
      apply((value as () => unknown)());
    });
    disposers.push(() => handle.dispose());
  } else {
    apply(value);
  }
}

/**
 * Apply props to an element. Reactive getters (`() => value`) bind via effects.
 * Skips redundant DOM writes when values are unchanged.
 */
export function applyProps(el: Element, props: Record<string, unknown>): Disposer {
  const disposers: Disposer[] = [];
  let className = "";
  let prevStyle: Record<string, string | number> | null = null;

  for (const [rawName, rawValue] of Object.entries(props)) {
    if (rawName === "children" || rawName === "ref" || rawName === "key") continue;

    const name = rawName === "class" ? "className" : rawName;

    if (isEventProp(name)) {
      if (typeof rawValue === "function") {
        const type = eventName(name);
        const handler = rawValue as EventListener;
        el.addEventListener(type, handler);
        disposers.push(() => el.removeEventListener(type, handler));
      }
      continue;
    }

    if (name === "className") {
      bind(disposers, rawValue, (value) => {
        const next = value == null ? "" : String(value);
        if (next === className) return;
        className = next;
        if (next) el.setAttribute("class", next);
        else el.removeAttribute("class");
      });
      continue;
    }

    if (name === "style") {
      bind(disposers, rawValue, (value) => {
        if (!value || typeof value !== "object") return;
        const style = value as Record<string, string | number>;
        // Reference equality — callers should pass stable objects when unchanged.
        if (style === prevStyle) return;
        prevStyle = style;
        setDomStyle(el as HTMLElement, style);
      });
      continue;
    }

    if (name === "value" || name === "checked") {
      bind(disposers, rawValue, (value) => {
        const input = el as HTMLInputElement;
        if (name === "checked") {
          const next = Boolean(value);
          if (input.checked !== next) input.checked = next;
          return;
        }
        const next = value == null ? "" : String(value);
        if (input.value !== next) input.value = next;
      });
      continue;
    }

    bind(disposers, rawValue, (value) => {
      if (value === false || value === null || value === undefined) {
        if (el.hasAttribute(name)) el.removeAttribute(name);
        return;
      }
      if (value === true) {
        if (!el.hasAttribute(name)) el.setAttribute(name, "");
        return;
      }
      const next = sanitizeAttrValue(name, String(value));
      if (el.getAttribute(name) !== next) el.setAttribute(name, next);
    });
  }

  return () => {
    for (let i = 0; i < disposers.length; i++) disposers[i]!();
  };
}
