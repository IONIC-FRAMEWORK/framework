import { describe, expect, it } from "vitest";
import { createMemoryHistory, toHref } from "./history.js";

describe("createMemoryHistory", () => {
  it("push / back / forward / go", () => {
    const h = createMemoryHistory("/");
    h.push("/a");
    h.push("/b");
    expect(h.location.pathname).toBe("/b");
    h.back();
    expect(h.location.pathname).toBe("/a");
    h.forward();
    expect(h.location.pathname).toBe("/b");
    h.go(-2);
    expect(h.location.pathname).toBe("/");
  });

  it("replace updates current entry", () => {
    const h = createMemoryHistory("/");
    h.push("/a");
    h.replace("/b");
    expect(h.location.pathname).toBe("/b");
    h.back();
    expect(h.location.pathname).toBe("/");
  });

  it("listen receives actions", () => {
    const h = createMemoryHistory("/");
    const events: string[] = [];
    h.listen((_loc, action) => events.push(action));
    h.push("/x");
    h.replace("/y");
    h.back();
    expect(events).toEqual(["push", "replace", "pop"]);
  });

  it("toHref joins parts", () => {
    expect(toHref({ pathname: "/a", search: "?q=1", hash: "#t" })).toBe(
      "/a?q=1#t",
    );
  });
});
