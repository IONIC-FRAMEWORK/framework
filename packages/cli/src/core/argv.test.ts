import { describe, expect, it } from "vitest";
import { parseArgv, isKnownCommand } from "../core/argv.js";

describe("parseArgv", () => {
  it("parses a command and positional args", () => {
    const parsed = parseArgv(["create", "my-app", "--yes"]);
    expect(parsed.command).toBe("create");
    expect(parsed.positional).toEqual(["my-app"]);
    expect(parsed.flags.yes).toBe(true);
  });

  it("parses --cwd and --verbose", () => {
    const parsed = parseArgv(["doctor", "--cwd", "/tmp/app", "--verbose"]);
    expect(parsed.command).toBe("doctor");
    expect(parsed.flags.cwd).toBe("/tmp/app");
    expect(parsed.flags.verbose).toBe(true);
  });

  it("parses --cwd=value form", () => {
    const parsed = parseArgv(["lint", "--cwd=/projects/demo"]);
    expect(parsed.flags.cwd).toBe("/projects/demo");
  });

  it("treats unknown tokens as positionals when no command", () => {
    const parsed = parseArgv(["not-a-command"]);
    expect(parsed.command).toBeUndefined();
    expect(parsed.positional).toEqual(["not-a-command"]);
  });

  it("recognizes known commands", () => {
    expect(isKnownCommand("build")).toBe(true);
    expect(isKnownCommand("nope")).toBe(false);
  });
});
