/**
 * @ionicfw/router — zero-config file-based routing for IONIC Framework.
 */

export type {
  HistoryAdapter,
  HistoryLocation,
  HttpMethod,
  IonicRouter,
  LazyModule,
  LocationInfo,
  MatchedRoute,
  MiddlewareNext,
  NavigationContext,
  NavigationHook,
  NavigationResult,
  PathSegment,
  Redirect,
  RouteGuard,
  RouteGuardResult,
  RouteMeta,
  RouteMiddleware,
  RouteModule,
  RouteModuleExports,
  RouteParams,
  RouteRecord,
  Router,
  RouterOptions,
  SegmentKind,
} from "./types.js";

export {
  parseRoutesFromFiles,
  filePathToRoute,
  parseSegmentToken,
  parsePattern,
  scoreRoute,
  resolveLayouts,
  createRouteRecord,
  isPageFile,
  isLayoutFile,
  normalizeFilePath,
} from "./parse/file-path.js";

export { matchRoutes, matchRoute, splitPathname } from "./match/matcher.js";

export {
  createMemoryHistory,
  createBrowserHistory,
  toHref,
} from "./history/history.js";

export { createRouter } from "./navigation/router.js";
export { resolveRedirect, joinBase, stripBase } from "./navigation/redirect.js";
export {
  runGuards,
  runMiddleware,
  collectRouteGuards,
  collectRouteMiddleware,
} from "./navigation/pipeline.js";

export { prefetchRoute } from "./prefetch/prefetch.js";
export {
  resolveMeta,
  applyMetaToDocument,
  loadRouteModule,
} from "./metadata/metadata.js";

export {
  createFileRouter,
  discoverAppFiles,
  createLegacyRouter,
} from "./create-file-router.js";
