import { createRegistry } from "../core/registry.js";
import { createCommand } from "./create.js";
import { installCommand } from "./install.js";
import { devCommand } from "./dev.js";
import { buildCommand } from "./build.js";
import { testCommand, lintCommand } from "./test-lint.js";
import { doctorCommand } from "./doctor.js";
import { deployCommand } from "./deploy.js";
import { upgradeCommand } from "./upgrade.js";
import { benchmarkCommand } from "./benchmark.js";

export function createDefaultRegistry() {
  return createRegistry([
    createCommand,
    installCommand,
    devCommand,
    buildCommand,
    testCommand,
    lintCommand,
    doctorCommand,
    deployCommand,
    upgradeCommand,
    benchmarkCommand,
  ]);
}

export {
  createCommand,
  installCommand,
  devCommand,
  buildCommand,
  testCommand,
  lintCommand,
  doctorCommand,
  deployCommand,
  upgradeCommand,
  benchmarkCommand,
};
