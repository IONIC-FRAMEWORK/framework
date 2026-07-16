import { describe, expect, it } from "vitest";
import {
  CURRENT_VERSION,
  FRAMEWORK_NAME,
  FRAMEWORK_SCOPE,
  IonicError,
  createDiagnostic,
  err,
  isErr,
  isOk,
  mapErr,
  mapOk,
  notImplemented,
  ok,
  unwrap,
  unwrapOr,
} from "./index.js";

describe("Result helpers", () => {
  it("ok / err discriminators", () => {
    const good = ok(42);
    const bad = err(new Error("nope"));
    expect(isOk(good)).toBe(true);
    expect(isErr(bad)).toBe(true);
    expect(unwrap(good)).toBe(42);
    expect(unwrapOr(bad, 7)).toBe(7);
  });

  it("mapOk / mapErr", () => {
    expect(mapOk(ok(2), (n) => n * 3)).toEqual(ok(6));
    expect(mapErr(err("x"), (e) => e.toUpperCase())).toEqual(err("X"));
  });

  it("unwrap throws on err", () => {
    expect(() => unwrap(err(new Error("boom")))).toThrow("boom");
  });
});

describe("diagnostics + errors", () => {
  it("createDiagnostic fills defaults", () => {
    const d = createDiagnostic({
      code: "IONIC_TEST",
      message: "hello",
      severity: "warning",
    });
    expect(d.code).toBe("IONIC_TEST");
    expect(d.message).toBe("hello");
  });

  it("notImplemented throws IonicError with roadmap hint", () => {
    expect(() => notImplemented("Widget", "Phase 99")).toThrow(IonicError);
    try {
      notImplemented("Widget", "Phase 99");
    } catch (e) {
      expect(e).toBeInstanceOf(IonicError);
      expect((e as IonicError).code).toBe("IONIC_NOT_IMPLEMENTED");
      expect((e as IonicError).message).toContain("roadmap");
    }
  });

  it("exports framework meta", () => {
    expect(FRAMEWORK_NAME).toContain("IONIC");
    expect(FRAMEWORK_SCOPE).toBe("@ionicfw");
    expect(CURRENT_VERSION).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
