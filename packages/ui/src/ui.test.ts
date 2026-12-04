import { describe, expect, it, vi } from "vitest";
import { animate, applyTheme, resolveMode, themeCss } from "./index.js";

function fakeEl() {
  const attrs: Record<string, string> = {};
  const vars: Record<string, string> = {};
  return {
    attrs,
    vars,
    el: {
      setAttribute: (k: string, v: string) => void (attrs[k] = v),
      style: { setProperty: (k: string, v: string) => void (vars[k] = v) },
    },
  };
}

describe("ui", () => {
  it("renders theme CSS and rejects injection", () => {
    expect(themeCss({ "color-bg": "#fff", "--fg": "#000" })).toBe(
      ":root{--color-bg:#fff;--fg:#000}",
    );
    expect(() => themeCss({ x: "red;}</style><script>" })).toThrow(/Unsafe/);
    expect(() => themeCss({ "a b": "1" })).toThrow(/Invalid/);
  });

  it("resolves system mode from preference", () => {
    expect(resolveMode("system", true)).toBe("dark");
    expect(resolveMode("light", true)).toBe("light");
  });

  it("applies theme to a target element", () => {
    const { attrs, vars, el } = fakeEl();
    expect(applyTheme({ mode: "dark", cssVariables: { accent: "#0af" }, target: el })).toBe("dark");
    expect(attrs["data-theme"]).toBe("dark");
    expect(vars["--accent"]).toBe("#0af");
  });

  it("throws helpfully outside a browser without a target", () => {
    expect(() => applyTheme()).toThrow(/no target element/);
  });

  it("awaits element.animate().finished", async () => {
    const finished = Promise.resolve();
    const el = { animate: vi.fn(() => ({ finished, cancel: vi.fn() })) };
    await animate(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 10 });
    expect(el.animate).toHaveBeenCalledOnce();
    await expect(animate({} as never, [])).rejects.toThrow(/Web Animations/);
  });
});
