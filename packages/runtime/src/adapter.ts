import { readFile } from "node:fs/promises";

export interface RuntimeAdapter {
  readonly name: "node" | "bun" | "deno";
  readFile(path: string): Promise<string>;
  env(key: string): string | undefined;
}

export const nodeRuntimeAdapter: RuntimeAdapter = {
  name: "node",
  readFile(path: string) {
    return readFile(path, "utf8");
  },
  env(key: string) {
    return process.env[key];
  },
};
