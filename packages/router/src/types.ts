/**
 * Router public types — file-based routing for IONIC Framework.
 */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

/** Route segment kinds used by the matcher */
export type SegmentKind = "static" | "dynamic" | "catchAll" | "optionalCatchAll";

export interface PathSegment {
  readonly kind: SegmentKind;
  /** Static text, or param name for dynamic/catch-all */
  readonly value: string;
}

export interface RouteMeta {
  readonly title?: string;
  readonly description?: string;
  readonly og?: Readonly<Record<string, string>>;
  readonly robots?: string;
  readonly canonical?: string;
  /** Arbitrary SEO / app metadata */
  readonly [key: string]: unknown;
}

export type Redirect =
  | string
  | { readonly to: string; readonly status?: 301 | 302 | 307 | 308; readonly external?: boolean };

export type RouteGuardResult =
  | true
  | false
  | { readonly redirect: Redirect }
  | Promise<true | false | { readonly redirect: Redirect }>;

export type RouteGuard = (ctx: NavigationContext) => RouteGuardResult;

export type MiddlewareNext = () => Promise<NavigationResult>;
export type RouteMiddleware = (
  ctx: NavigationContext,
  next: MiddlewareNext,
) => Promise<NavigationResult>;

export type LazyModule = () => Promise<RouteModuleExports>;

export interface RouteModuleExports {
  readonly default?: unknown;
  readonly meta?: RouteMeta | (() => RouteMeta | Promise<RouteMeta>);
  readonly guard?: RouteGuard;
  readonly middleware?: RouteMiddleware | readonly RouteMiddleware[];
  readonly redirect?: Redirect | (() => Redirect);
  readonly GET?: unknown;
  readonly POST?: unknown;
  readonly PUT?: unknown;
  readonly PATCH?: unknown;
  readonly DELETE?: unknown;
}

/**
 * Compiled route record (from file path or explicit registration).
 */
export interface RouteRecord {
  /** Pattern like /users/:id or /docs/*slug */
  readonly path: string;
  /** Original filesystem path relative to app/ */
  readonly file: string;
  readonly segments: readonly PathSegment[];
  /** Specificity score — higher matches first among collisions */
  readonly score: number;
  /** Layout files from root → leaf */
  readonly layouts: readonly string[];
  /** Route group names encountered (URL-invisible) */
  readonly groups: readonly string[];
  readonly lazy?: LazyModule;
  readonly module?: RouteModuleExports;
  readonly meta?: RouteMeta;
  readonly redirect?: Redirect | (() => Redirect);
  readonly guard?: RouteGuard;
  readonly middleware?: readonly RouteMiddleware[];
}

/** @deprecated Prefer RouteRecord — kept for Phase 1 API compatibility */
export interface RouteModule {
  readonly path: string;
  readonly file: string;
  readonly default?: unknown;
  readonly GET?: unknown;
  readonly POST?: unknown;
  readonly PUT?: unknown;
  readonly PATCH?: unknown;
  readonly DELETE?: unknown;
}

export interface RouteParams {
  readonly [key: string]: string | string[] | undefined;
}

export interface LocationInfo {
  readonly pathname: string;
  readonly search: string;
  readonly hash: string;
  readonly href: string;
}

export interface MatchedRoute {
  readonly route: RouteRecord;
  readonly params: RouteParams;
  readonly pathname: string;
}

export interface NavigationContext {
  readonly from: MatchedRoute | null;
  readonly to: MatchedRoute | null;
  readonly location: LocationInfo;
  readonly params: RouteParams;
  readonly intent: "push" | "replace" | "pop" | "prefetch";
}

export interface NavigationResult {
  readonly ok: boolean;
  readonly match: MatchedRoute | null;
  readonly redirectedTo?: string;
  readonly cancelled?: boolean;
  readonly reason?: string;
}

export type NavigationHook = (
  ctx: NavigationContext,
) => void | false | { redirect: Redirect } | Promise<void | false | { redirect: Redirect }>;

export interface RouterOptions {
  readonly routes: readonly RouteRecord[];
  readonly history?: HistoryAdapter;
  /** Custom 404 route path pattern (default: none — returns null match) */
  readonly notFound?: RouteRecord;
  readonly base?: string;
}

export interface HistoryLocation {
  readonly pathname: string;
  readonly search: string;
  readonly hash: string;
  readonly state: unknown;
}

export interface HistoryAdapter {
  readonly location: HistoryLocation;
  push(path: string, state?: unknown): void;
  replace(path: string, state?: unknown): void;
  back(): void;
  forward(): void;
  go(delta: number): void;
  listen(listener: (loc: HistoryLocation, action: "push" | "replace" | "pop") => void): () => void;
}

export interface IonicRouter {
  push(to: string, options?: { replace?: boolean; state?: unknown }): Promise<NavigationResult>;
  replace(to: string, state?: unknown): Promise<NavigationResult>;
  back(): void;
  forward(): void;
  go(delta: number): void;
  /** Current dynamic params for the active match */
  params(): RouteParams;
  /** Active location + match */
  current(): {
    readonly location: LocationInfo;
    readonly match: MatchedRoute | null;
  };
  match(pathname: string): MatchedRoute | null;
  list(): readonly RouteRecord[];
  prefetch(to: string): Promise<void>;
  beforeEach(hook: NavigationHook): () => void;
  afterEach(hook: NavigationHook): () => void;
  destroy(): void;
}

/** Phase 1 compatibility façade */
export interface Router {
  match(pathname: string): RouteModule | null;
  list(): readonly RouteModule[];
}
