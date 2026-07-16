/**
 * SSR module barrel.
 */

export type {
  CachePolicy,
  ErrorBoundaryFallback,
  HydrationKind,
  HydrationManifest,
  HydrationNode,
  IonicComponentMeta,
  PageMetadata,
  Renderable,
  SSRRenderOptions,
  SSRRenderResult,
  SerializedPayload,
  ServerComponent,
  StreamRenderOptions,
} from "./types.js";

export {
  renderPage,
  renderPageBody,
  renderAppTree,
} from "./renderer.js";

export {
  streamPage,
  collectStream,
  renderToWebStream,
  renderToResponse,
  renderPageStreaming,
  renderLoadingShell,
  renderStreamError,
} from "./streaming.js";

export {
  HydrationRegistry,
  resetHydrationIds,
} from "./hydration.js";

export {
  createPayload,
  renderPayloadScript,
  sanitizeForScriptTag,
  serializeValue,
  stripNonSerializable,
} from "./serializer.js";

export {
  generateClientBootstrap,
  readBootstrapGlobal,
  readEmbeddedPayload,
  selectHydrationTargets,
} from "./client-runtime.js";

export type { BootstrapOptions } from "./client-runtime.js";

export {
  resolveMetadata,
  renderHead,
  renderHeadClose,
  renderDocumentClose,
} from "./metadata.js";

export {
  cacheKey,
  clearCache,
  getCached,
  invalidateByTag,
  setCached,
} from "./cache.js";

export {
  ErrorBoundary,
  SSRError,
  renderErrorFallback,
  withErrorBoundary,
} from "./error-boundary.js";

export { assertHtmlId, assertJsIdent } from "./safe-ids.js";
