import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { deploy, renderDockerfile, renderSystemdUnit } from "./index.js";

const dirs: string[] = [];
const tmp = () => {
  const d = mkdtempSync(join(tmpdir(), "ionic-deploy-"));
  dirs.push(d);
  return d;
};
afterEach(() => dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true })));

describe("deploy", () => {
  it("writes a Dockerfile and .dockerignore", async () => {
    const dir = tmp();
    const res = await deploy({ target: "docker", projectDir: dir, port: 8080 });
    expect(res.files).toEqual(["Dockerfile", ".dockerignore"]);
    const df = readFileSync(join(dir, "Dockerfile"), "utf8");
    expect(df).toContain("EXPOSE 8080");
    expect(df).toContain("USER node");
    expect(readFileSync(join(dir, ".dockerignore"), "utf8")).toContain(".env");
  });

  it("refuses to overwrite without force", async () => {
    const dir = tmp();
    await deploy({ target: "docker", projectDir: dir });
    await expect(deploy({ target: "docker", projectDir: dir })).rejects.toMatchObject({
      code: "IONIC_DEPLOY_EXISTS",
    });
    await expect(deploy({ target: "docker", projectDir: dir, force: true })).resolves.toBeTruthy();
  });

  it("sanitises the app name in systemd units", () => {
    const unit = renderSystemdUnit("My App; rm -rf /", 3000);
    expect(unit).not.toContain(";");
    expect(unit).toContain("NoNewPrivileges=true");
  });

  it("rejects invalid ports", () => {
    expect(() => renderDockerfile(70000)).toThrow(/Invalid port/);
  });

  it("reports planned targets as not implemented", async () => {
    await expect(deploy({ target: "vercel", projectDir: tmp() })).rejects.toMatchObject({
      code: "IONIC_NOT_IMPLEMENTED",
    });
  });
});
