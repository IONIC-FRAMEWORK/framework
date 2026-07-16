/**
 * @ionicfw/devtools — diagnostics & DX tooling
 */

import { notImplemented } from "@ionicfw/shared";
import type { Diagnostic } from "@ionicfw/shared";

export interface DevtoolsOptions {
  readonly enabled?: boolean;
}

export interface DevtoolsHandle {
  report(diagnostic: Diagnostic): void;
  flush(): Promise<void>;
}

/**
 * Attach framework devtools (overlay, diagnostics stream).
 * @throws Not fully implemented until runtime Phase 4+
 */
export function createDevtools(_options?: DevtoolsOptions): DevtoolsHandle {
  notImplemented("devtools.createDevtools", "Phase 4+");
}
