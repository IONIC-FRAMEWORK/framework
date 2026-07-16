/**
 * @ionicfw/deploy — one-command deployment (Phase 10)
 */

import { notImplemented } from "@ionicfw/shared";

export type DeployTarget =
  | "vps"
  | "docker"
  | "railway"
  | "coolify"
  | "cloudflare"
  | "vercel"
  | "netlify";

export interface DeployOptions {
  readonly target: DeployTarget;
  readonly projectDir: string;
  readonly env?: Readonly<Record<string, string>>;
}

export interface DeployResult {
  readonly target: DeployTarget;
  readonly url?: string;
  readonly logs: readonly string[];
}

/**
 * Deploy an IONIC app to a supported target.
 * @throws Phase 10 — not implemented yet
 */
export async function deploy(_options: DeployOptions): Promise<DeployResult> {
  notImplemented("deploy.deploy", "Phase 10");
}

export interface DeployAdapter {
  readonly target: DeployTarget;
  deploy(options: DeployOptions): Promise<DeployResult>;
}
