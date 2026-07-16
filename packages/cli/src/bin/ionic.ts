#!/usr/bin/env node
import { runCli } from "../core/runner.js";
import { createDefaultRegistry } from "../commands/index.js";

async function main(): Promise<void> {
  const result = await runCli({
    registry: createDefaultRegistry(),
  });
  process.exitCode = result.exitCode;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[ionic:error] ${message}`);
  process.exitCode = 2;
});
