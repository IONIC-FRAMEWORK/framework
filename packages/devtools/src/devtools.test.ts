import { createDiagnostic } from "@ionicfw/shared";
import { describe, expect, it, vi } from "vitest";
import { createDevtools, formatDiagnostic } from "./index.js";

const d = (code: string, severity: "error" | "warning" | "info" = "error") =>
  createDiagnostic({ code, message: `m-${code}`, severity });

describe("devtools", () => {
  it("retains a bounded buffer", () => {
    const dt = createDevtools({ maxEntries: 2 });
    dt.report(d("A"));
    dt.report(d("B"));
    dt.report(d("C"));
    expect(dt.entries().map((e) => e.code)).toEqual(["B", "C"]);
  });

  it("notifies subscribers and survives throwing listeners", () => {
    const dt = createDevtools();
    const ok = vi.fn();
    dt.subscribe(() => {
      throw new Error("boom");
    });
    const off = dt.subscribe(ok);
    dt.report(d("A"));
    off();
    dt.report(d("B"));
    expect(ok).toHaveBeenCalledTimes(1);
  });

  it("does nothing when disabled and routes by severity to the sink", () => {
    const sink = { error: vi.fn(), warn: vi.fn(), info: vi.fn() };
    const off = createDevtools({ enabled: false, sink });
    off.report(d("A"));
    expect(off.entries()).toEqual([]);
    const on = createDevtools({ sink });
    on.report(d("E"));
    on.report(d("W", "warning"));
    expect(sink.error).toHaveBeenCalledOnce();
    expect(sink.warn).toHaveBeenCalledOnce();
  });

  it("formats diagnostics with hint and location", () => {
    const text = formatDiagnostic(
      createDiagnostic({ code: "X1", message: "bad", hint: "fix it", file: "a.ts" }),
    );
    expect(text).toContain("[X1] error: bad (a.ts)");
    expect(text).toContain("hint: fix it");
  });
});
