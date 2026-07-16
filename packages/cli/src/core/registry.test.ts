import { describe, expect, it } from "vitest";
import { createRegistry } from "../core/registry.js";
import type { CommandDefinition } from "../core/types.js";

describe("CommandRegistry", () => {
  it("registers and lists commands", () => {
    const command: CommandDefinition = {
      name: "doctor",
      description: "diagnose",
      async run() {
        return { exitCode: 0, diagnostics: [] };
      },
    };
    const registry = createRegistry([command]);
    expect(registry.get("doctor")?.description).toBe("diagnose");
    expect(registry.list()).toHaveLength(1);
  });

  it("rejects duplicate registrations", () => {
    const command: CommandDefinition = {
      name: "lint",
      description: "lint",
      async run() {
        return { exitCode: 0, diagnostics: [] };
      },
    };
    expect(() => createRegistry([command, command])).toThrow(/Duplicate/);
  });
});
