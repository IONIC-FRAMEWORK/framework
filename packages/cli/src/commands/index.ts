import { createRegistry } from "../core/registry.js";
import { createCommand } from "./create.js";
import { devCommand } from "./dev.js";
import { buildCommand } from "./build.js";
import { testCommand, lintCommand } from "./test-lint.js";
import { doctorCommand } from "./doctor.js";
import { deployCommand } from "./deploy.js";
import { upgradeCommand } from "./upgrade.js";

export function createDefaultRegistry() {
  return createRegistry([
    createCommand,
    devCommand,
    buildCommand,
    testCommand,
    lintCommand,
    doctorCommand,
    deployCommand,
    upgradeCommand,
  ]);
}

export {
  createCommand,
  devCommand,
  buildCommand,
  testCommand,
  lintCommand,
  doctorCommand,
  deployCommand,
  upgradeCommand,
};
