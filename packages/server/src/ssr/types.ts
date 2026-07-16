/**
 * SSR public types — stable contract for streaming render + hydration.
 */

import type { Child, Component } from "@ionicfw/runtime";

export interface PageMetadata {
  readonly title?: string;
  readonly description?: string;
  readonly robots?: string;
  readonly canonical?: string;
  readonly lang?: string;
  readonly og?: Readonly<Record<string, string>>;
  readonly [key: string]: unknown;
}

export type HydrationKind = "text" | "attr" | "event" | "island" | "root";

export interface HydrationNode {
  readonly id: string;
  readonly kind: HydrationKind;
  readonly islandId?: string;
  readonly tag?: string;
}

export interface HydrationManifest {
  readonly nodes: Readonly<Record<string, HydrationNode>>;
  readonly islands: readonly string[];
  readonly rootId: string;
  readonly clientEntry?: string;
  readonly partial: boolean;
}

export interface SerializedPayload {
  readonly props: Readonly<Record<string, unknown>>;
  readonly data: unknown;
  readonly buildId?: string;
}

export interface CachePolicy {
  readonly key?: string;
  readonly ttlMs?: number;
  readonly tags?: readonly string[];
}

export interface IonicComponentMeta {
  /** Client-only island — server emits shell + hydrate marker */
  readonly client?: boolean;
  readonly island?: boolean;
  /** Explicit server component (default for async exports) */
  readonly server?: boolean;
  readonly loading?: Component;
  readonly fallback?: Component;
}

export type ServerComponent<P extends object = Record<string, unknown>> =
  Component<P> & {
    readonly $$ionic?: IonicComponentMeta;
  };

export type Renderable =
  | Child
  | ServerComponent
  | (() => Child | Promise<Child>);

export interface SSRRenderOptions {
  readonly requestUrl?: string;
  readonly metadata?: PageMetadata | (() => PageMetadata | Promise<PageMetadata>);
  readonly clientEntry?: string;
  readonly partialHydration?: boolean;
  readonly cache?: CachePolicy;
  readonly rootId?: string;
  readonly lang?: string;
  readonly bootstrapGlobal?: string;
  readonly serializeData?: () => unknown | Promise<unknown>;
}

export interface SSRRenderResult {
  readonly html: string;
  readonly manifest: HydrationManifest;
  readonly payload: SerializedPayload;
  readonly metadata: PageMetadata;
}

export interface StreamRenderOptions extends SSRRenderOptions {
  readonly shell?: boolean;
  readonly onChunk?: (chunk: string) => void;
}
export interface ErrorBoundaryFallback {
  readonly message?: string;
  readonly status?: number;
}
