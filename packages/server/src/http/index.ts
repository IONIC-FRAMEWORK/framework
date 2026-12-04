/**
 * Node HTTP listener + Fetch Request/Response bridge.
 */

import {
  createServer as createHttpServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { Renderable, SSRRenderOptions } from "../ssr/types.js";
import { renderPage, renderToResponse } from "../ssr/index.js";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" | "OPTIONS";

export interface IonicRequest {
  readonly method: HttpMethod;
  readonly url: string;
  readonly headers: Headers;
  readonly params: Readonly<Record<string, string>>;
  readonly query: Readonly<Record<string, string>>;
  json<T = unknown>(): Promise<T>;
  text(): Promise<string>;
}

export interface IonicResponse {
  status?: number;
  headers?: Record<string, string>;
  body?: unknown;
}

export type RouteHandler = (
  request: IonicRequest,
) => IonicResponse | Promise<IonicResponse> | unknown;

export interface Middleware {
  (request: IonicRequest, next: () => Promise<IonicResponse>): Promise<IonicResponse>;
}

export type FetchHandler = (request: Request) => Response | Promise<Response>;

export interface ServerOptions {
  readonly port?: number;
  readonly hostname?: string;
  readonly middleware?: readonly Middleware[];
  /** Fetch-compatible request handler (required for a working server). */
  readonly fetch?: FetchHandler;
}

export interface ServerHandle {
  url: string;
  close(): Promise<void>;
}

function incomingToRequest(req: IncomingMessage): Request {
  const host = req.headers.host ?? "localhost";
  const url = new URL(req.url ?? "/", `http://${host}`);
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const v of value) headers.append(key, v);
    } else {
      headers.set(key, value);
    }
  }
  const method = (req.method ?? "GET").toUpperCase();
  const init: RequestInit = { method, headers };
  if (method !== "GET" && method !== "HEAD") {
    init.body = req as unknown as BodyInit;
    // @ts-expect-error Node undici duplex for streaming bodies
    init.duplex = "half";
  }
  return new Request(url, init);
}

async function writeResponse(res: ServerResponse, response: Response): Promise<void> {
  res.statusCode = response.status;
  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });
  if (!response.body) {
    res.end();
    return;
  }
  const buf = Buffer.from(await response.arrayBuffer());
  res.end(buf);
}

/**
 * Start the IONIC HTTP server (Node.js).
 * Resolves after the port is bound (supports `port: 0` for ephemeral).
 */
export async function createServer(options: ServerOptions = {}): Promise<ServerHandle> {
  const port = options.port ?? 3000;
  const hostname = options.hostname ?? "localhost";
  const fetchHandler = options.fetch;

  if (!fetchHandler) {
    throw new Error(
      "@ionicfw/server: createServer requires options.fetch — a (request: Request) => Response handler.",
    );
  }

  // `localhost` binds loopback IPv4 only (works on Windows where it may resolve to ::1,
  // and never exposes a dev server to the network). Use hostname "0.0.0.0" to listen publicly.
  const listenHost = hostname === "localhost" ? "127.0.0.1" : hostname;

  const server = createHttpServer((req, res) => {
    void (async () => {
      try {
        const request = incomingToRequest(req);
        const response = await fetchHandler(request);
        await writeResponse(res, response);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        if (!res.headersSent) {
          res.statusCode = 500;
          res.setHeader("Content-Type", "text/plain; charset=utf-8");
          res.end(`Internal Server Error\n${message}`);
        }
      }
    })();
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, listenHost, () => resolve());
  });

  const addr = server.address();
  const actualPort = typeof addr === "object" && addr !== null ? addr.port : port;
  const displayHost = hostname === "0.0.0.0" || listenHost === "0.0.0.0" ? "localhost" : hostname;

  return {
    url: `http://${displayHost}:${actualPort}`,
    close: () =>
      new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

export interface SSRHandlerOptions extends SSRRenderOptions {
  readonly render: Renderable;
  readonly stream?: boolean;
}

/**
 * Fetch-compatible SSR page handler (single root component).
 */
export function createSSRHandler(options: SSRHandlerOptions) {
  const { render, stream, ...ssrOptions } = options;
  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const merged: SSRRenderOptions = {
      ...ssrOptions,
      requestUrl: url.pathname + url.search,
    };
    if (stream) {
      return renderToResponse(render, merged);
    }
    const result = await renderPage(render, merged);
    return new Response(result.html, {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  };
}
