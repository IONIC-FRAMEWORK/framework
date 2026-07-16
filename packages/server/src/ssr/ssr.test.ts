import { describe, expect, it, beforeEach } from "vitest";
import { h, type Component } from "@ionicfw/runtime";
import {
  clearCache,
  collectStream,
  generateClientBootstrap,
  renderPage,
  resetHydrationIds,
  streamPage,
  withErrorBoundary,
} from "./index.js";
import type { ServerComponent } from "./types.js";

async function getData() {
  return { title: "Hello SSR" };
}

async function AsyncPage() {
  const data = await getData();
  return h("h1", null, data.title);
}

function SyncPage() {
  return h("main", null, h("p", null, "Sync"));
}

const ClientCounter: ServerComponent = () =>
  h("button", { onClick: () => {} }, "Click");
ClientCounter.$$ionic = { client: true, island: true };

describe("renderPage", () => {
  beforeEach(() => {
    resetHydrationIds(true);
    clearCache();
  });

  it("renders async server components", async () => {
    const result = await renderPage(AsyncPage, {
      metadata: { title: "Home", description: "Welcome" },
    });
    expect(result.html).toContain("Hello SSR");
    expect(result.html).toContain("<title>Home</title>");
    expect(result.html).toContain('name="description"');
    expect(result.metadata.title).toBe("Home");
  });

  it("embeds hydration manifest and payload", async () => {
    const result = await renderPage(SyncPage, {
      clientEntry: "/client.js",
      serializeData: () => ({ ok: true }),
    });
    expect(result.html).toContain('id="ionic-root"');
    expect(result.html).toContain("window.__IONIC__=");
    expect(result.html).toContain('"clientEntry":"/client.js"');
    expect(result.payload.data).toEqual({ ok: true });
    expect(result.manifest.rootId).toBe("ionic-root");
  });

  it("marks client islands for partial hydration", async () => {
    const result = await renderPage(
      () => h("div", null, h(ClientCounter, null)),
      { partialHydration: true },
    );
    expect(result.html).toContain("data-ionic-island=");
    expect(result.manifest.islands.length).toBeGreaterThan(0);
    expect(result.manifest.partial).toBe(true);
  });

  it("caches rendered pages by URL", async () => {
    let calls = 0;
    const Page = async () => {
      calls += 1;
      return h("span", null, `calls:${calls}`);
    };
    await renderPage(Page, {
      requestUrl: "/cached",
      cache: { ttlMs: 60_000 },
    });
    const second = await renderPage(Page, {
      requestUrl: "/cached",
      cache: { ttlMs: 60_000 },
    });
    expect(calls).toBe(1);
    expect(second.html).toContain("calls:1");
  });

  it("escapes HTML in text nodes", async () => {
    const result = await renderPage(() =>
      h("p", null, "<script>alert(1)</script>"),
    );
    expect(result.html).toContain("&lt;script&gt;");
    expect(result.html).not.toContain("<script>alert(1)</script>");
  });

  it("rejects unsafe rootId values", async () => {
    await expect(
      renderPage(SyncPage, { rootId: `x"><script>alert(1)</script>` }),
    ).rejects.toMatchObject({ code: "IONIC_SSR_BAD_ID" });
  });

  it("rejects unsafe bootstrapGlobal values", async () => {
    await expect(
      renderPage(SyncPage, { bootstrapGlobal: "x;alert(1)//" }),
    ).rejects.toMatchObject({ code: "IONIC_SSR_BAD_IDENT" });
  });
});

describe("streamPage", () => {
  beforeEach(() => resetHydrationIds(true));

  it("streams progressive HTML chunks", async () => {
    const chunks: string[] = [];
    for await (const chunk of streamPage(AsyncPage, {
      metadata: { title: "Stream" },
    })) {
      chunks.push(chunk);
    }
    const html = chunks.join("");
    expect(chunks.length).toBeGreaterThan(2);
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Hello SSR");
    expect(html).toContain("</html>");
  });

  it("collectStream matches buffered render structure", async () => {
    resetHydrationIds(true);
    const streamed = await collectStream(SyncPage);
    resetHydrationIds(true);
    const buffered = (await renderPage(SyncPage)).html;
    expect(streamed.replace(/data-ionic-hydrate="[^"]+"/g, "")).toBe(
      buffered.replace(/data-ionic-hydrate="[^"]+"/g, ""),
    );
  });
});

describe("error boundaries", () => {
  it("renders fallback on thrown errors", async () => {
    const Broken: Component = () => {
      throw new Error("boom");
    };
    const out = await withErrorBoundary(() => {
      throw new Error("boom");
    });
    expect(out).toContain("boom");
    const page = await renderPage(Broken);
    expect(page.html).toContain("boom");
  });
});

describe("client bootstrap", () => {
  it("generates safe inline JSON", () => {
    const script = generateClientBootstrap(
      {
        nodes: {},
        islands: [],
        rootId: "ionic-root",
        partial: true,
      },
      { props: {}, data: { x: 1 } },
    );
    expect(script).toContain("window.__IONIC__=");
    expect(script).toMatch(/window\.__IONIC__=\{.*"x":1/s);
    expect(script).not.toMatch(/\\u003c\/script/i);
  });
});

describe("complex page", () => {
  it("renders nested async layout with metadata and islands", async () => {
    async function Layout(props: { children?: unknown }) {
      const header = await Promise.resolve("Site");
      return h(
        "section",
        null,
        h("header", null, header),
        props.children ?? null,
      );
    }

    async function Page() {
      const items = await Promise.resolve(["a", "b", "c"]);
      return h(
        Layout,
        null,
        h(
          "ul",
          null,
          ...items.map((item) => h("li", { key: item }, item)),
        ),
        h(ClientCounter, null),
      );
    }

    const result = await renderPage(Page, {
      metadata: {
        title: "Complex",
        description: "Nested async SSR",
        og: { title: "Complex OG" },
      },
      partialHydration: true,
    });

    expect(result.html).toContain(">Site</header>");
    expect(result.html).toContain(">a</li>");
    expect(result.html).toContain('property="og:title"');
    expect(result.manifest.islands.length).toBe(1);
  });
});
