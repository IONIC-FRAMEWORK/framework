/**
 * @ionicfw/server — streaming SSR + HTTP primitives.
 */

export type {
  HttpMethod,
  IonicRequest,
  IonicResponse,
  Middleware,
  RouteHandler,
  ServerHandle,
  ServerOptions,
  SSRHandlerOptions,
  FetchHandler,
} from "./http/index.js";

export type { AppHandlerOptions } from "./http/app-handler.js";

export {
  createServer,
  createSSRHandler,
  DEFAULT_MAX_BODY_BYTES,
  PayloadTooLargeError,
  isPayloadTooLarge,
} from "./http/index.js";
export {
  createAppHandler,
  fileUrl,
  isCrossSiteRequest,
  resolveStaticFile,
} from "./http/app-handler.js";
export type { PageProps, RouteContext } from "./http/app-handler.js";

export * from "./ssr/index.js";
