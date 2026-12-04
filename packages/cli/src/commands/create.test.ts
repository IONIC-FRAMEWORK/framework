import { mkdtempSync, rmSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { runCli } from "../core/runner.js";
import { createDefaultRegistry } from "../commands/index.js";

const dirs: string[] = [];

afterEach(() => {
  for (const dir of dirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("ionic create + doctor", () => {
  it("scaffolds a project and doctor passes on it", async () => {
    const root = mkdtempSync(join(tmpdir(), "ionic-cli-"));
    dirs.push(root);

    const createResult = await runCli({
      argv: ["create", "demo-app", "--yes", "--quiet"],
      cwd: root,
      registry: createDefaultRegistry(),
    });
    expect(createResult.exitCode).toBe(0);

    const appRoot = join(root, "demo-app");
    expect(existsSync(join(appRoot, "package.json"))).toBe(true);
    expect(existsSync(join(appRoot, "app", "index.ts"))).toBe(true);
    expect(existsSync(join(appRoot, "ionic.config.json"))).toBe(true);

    const pkg = JSON.parse(readFileSync(join(appRoot, "package.json"), "utf8")) as {
      name: string;
      dependencies?: Record<string, string>;
    };
    expect(pkg.name).toBe("demo-app");
    // CLI package lives in the monorepo → workspace:* + local pnpm-workspace.yaml
    expect(pkg.dependencies?.["@ionicfw/runtime"]).toBe("workspace:*");
    expect(existsSync(join(appRoot, "pnpm-workspace.yaml"))).toBe(true);

    const doctorResult = await runCli({
      argv: ["doctor", "--quiet"],
      cwd: appRoot,
      registry: createDefaultRegistry(),
    });
    expect(doctorResult.exitCode).toBe(0);
  });

  it("fails create when directory exists", async () => {
    const root = mkdtempSync(join(tmpdir(), "ionic-cli-"));
    dirs.push(root);

    await runCli({
      argv: ["create", "dup", "--yes", "--quiet"],
      cwd: root,
      registry: createDefaultRegistry(),
    });

    const second = await runCli({
      argv: ["create", "dup", "--yes", "--quiet"],
      cwd: root,
      registry: createDefaultRegistry(),
    });
    expect(second.exitCode).toBe(1);
    expect(second.diagnostics.some((d) => d.code === "IONIC_CLI_CREATE02")).toBe(true);
  });

  it("fails create on invalid project name", async () => {
    const root = mkdtempSync(join(tmpdir(), "ionic-cli-"));
    dirs.push(root);

    const result = await runCli({
      argv: ["create", "Bad Name!", "--yes", "--quiet"],
      cwd: root,
      registry: createDefaultRegistry(),
    });
    expect(result.exitCode).toBe(1);
    expect(result.diagnostics.some((d) => d.code === "IONIC_CLI_CREATE01")).toBe(true);
  });

  it("refuses create inside the framework monorepo without --force", async () => {
    // This test file lives under packages/cli — walk up to monorepo root
    const frameworkRoot = join(import.meta.dirname, "..", "..", "..", "..");
    const result = await runCli({
      argv: ["create", "should-not-land", "--yes", "--quiet"],
      cwd: frameworkRoot,
      registry: createDefaultRegistry(),
    });
    expect(result.exitCode).toBe(1);
    expect(result.diagnostics.some((d) => d.code === "IONIC_CLI_CREATE03")).toBe(true);
  });

  it("prints help with exit 0", async () => {
    const result = await runCli({
      argv: ["--help"],
      registry: createDefaultRegistry(),
    });
    expect(result.exitCode).toBe(0);
  });

  it("returns error for unknown command", async () => {
    const result = await runCli({
      argv: ["wat"],
      registry: createDefaultRegistry(),
    });
    expect(result.exitCode).toBe(1);
  });
});

describe("cliVersion", () => {
  it("matches the CLI package version so scaffolds depend on the same release", async () => {
    const { cliVersion } = await import("./create.js");
    const { readFileSync } = await import("node:fs");
    const pkg = JSON.parse(
      readFileSync(new URL("../../package.json", import.meta.url), "utf8"),
    ) as { version: string };
    expect(cliVersion()).toBe(pkg.version);
  });
});
