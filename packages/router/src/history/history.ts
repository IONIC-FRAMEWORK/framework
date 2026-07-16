/**
 * History adapters — browser (client) and memory (tests / Node).
 */

import type { HistoryAdapter, HistoryLocation } from "../types.js";

function parseUrl(path: string): Omit<HistoryLocation, "state"> {
  try {
    const url = new URL(path, "http://ionic.local");
    return {
      pathname: url.pathname || "/",
      search: url.search,
      hash: url.hash,
    };
  } catch {
    return { pathname: path || "/", search: "", hash: "" };
  }
}

export function createMemoryHistory(
  initial = "/",
): HistoryAdapter {
  let loc: HistoryLocation = { ...parseUrl(initial), state: null };
  const stack: HistoryLocation[] = [{ ...loc }];
  let index = 0;
  const listeners = new Set<
    (loc: HistoryLocation, action: "push" | "replace" | "pop") => void
  >();

  const emit = (action: "push" | "replace" | "pop") => {
    for (const l of listeners) l(loc, action);
  };

  return {
    get location() {
      return loc;
    },
    push(path, state) {
      loc = { ...parseUrl(path), state: state ?? null };
      stack.splice(index + 1);
      stack.push({ ...loc });
      index = stack.length - 1;
      emit("push");
    },
    replace(path, state) {
      loc = { ...parseUrl(path), state: state ?? null };
      stack[index] = { ...loc };
      emit("replace");
    },
    back() {
      if (index <= 0) return;
      index--;
      loc = { ...stack[index]! };
      emit("pop");
    },
    forward() {
      if (index >= stack.length - 1) return;
      index++;
      loc = { ...stack[index]! };
      emit("pop");
    },
    go(delta) {
      const next = index + delta;
      if (next < 0 || next >= stack.length) return;
      index = next;
      loc = { ...stack[index]! };
      emit("pop");
    },
    listen(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function createBrowserHistory(): HistoryAdapter {
  if (typeof window === "undefined" || !window.history) {
    return createMemoryHistory("/");
  }

  const listeners = new Set<
    (loc: HistoryLocation, action: "push" | "replace" | "pop") => void
  >();

  const read = (): HistoryLocation => ({
    pathname: window.location.pathname || "/",
    search: window.location.search,
    hash: window.location.hash,
    state: window.history.state,
  });

  let loc = read();

  const emit = (action: "push" | "replace" | "pop") => {
    loc = read();
    for (const l of listeners) l(loc, action);
  };

  const onPop = () => emit("pop");
  window.addEventListener("popstate", onPop);

  const adapter: HistoryAdapter = {
    get location() {
      return loc;
    },
    push(path, state) {
      window.history.pushState(state ?? null, "", path);
      emit("push");
    },
    replace(path, state) {
      window.history.replaceState(state ?? null, "", path);
      emit("replace");
    },
    back() {
      window.history.back();
    },
    forward() {
      window.history.forward();
    },
    go(delta) {
      window.history.go(delta);
    },
    listen(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          window.removeEventListener("popstate", onPop);
        }
      };
    },
  };

  return adapter;
}

export function toHref(loc: Pick<HistoryLocation, "pathname" | "search" | "hash">): string {
  return `${loc.pathname}${loc.search}${loc.hash}`;
}
