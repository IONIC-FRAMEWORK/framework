/**
 * Framework identity and version metadata.
 */

export const FRAMEWORK_NAME = "IONIC Framework" as const;
export const FRAMEWORK_SCOPE = "@ionicfw" as const;
export const CURRENT_VERSION = "0.1.0" as const;

export type FrameworkVersion = typeof CURRENT_VERSION;

export interface PackageMeta {
  readonly name: string;
  readonly version: string;
  readonly description?: string;
}
