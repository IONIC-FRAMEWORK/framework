import { describe, expect, it } from "vitest";
import { BLOCKED_URL, h, renderToString } from "./index.js";

describe("SSR output encoding (regressions)", () => {
  it("drops attribute names that would inject markup", () => {
    const evil = { 'x onmouseover="alert(1)"': "1", "a>b": "1", ok: "yes" } as Record<
      string,
      string
    >;
    const html = renderToString(h("div", evil));
    expect(html).toBe('<div ok="yes"></div>');
  });

  it("blocks javascript:, vbscript: and data:text/html URLs, including obfuscated schemes", () => {
    for (const url of [
      "javascript:alert(1)",
      " JaVaScRiPt:alert(1)",
      "java\tscript:alert(1)",
      "vbscript:x",
      "data:text/html,<script>",
    ]) {
      expect(renderToString(h("a", { href: url }))).toBe(`<a href="${BLOCKED_URL}"></a>`);
    }
    expect(renderToString(h("img", { src: "data:image/png;base64,AAAA" }))).toContain(
      "data:image/png",
    );
    expect(renderToString(h("a", { href: "/notes?q=1&x=2" }))).toBe(
      '<a href="/notes?q=1&amp;x=2"></a>',
    );
    expect(renderToString(h("iframe", { srcdoc: "<script>alert(1)</script>" }))).toBe(
      '<iframe srcdoc=""></iframe>',
    );
  });

  it("rejects invalid tag names instead of emitting them", () => {
    expect(() => renderToString(h("img src=x onerror=alert(1)", null))).toThrow(
      /Invalid element name/,
    );
  });

  it("escapes text and attribute values", () => {
    expect(renderToString(h("p", { title: '"><script>' }, "<b>"))).toBe(
      '<p title="&quot;&gt;&lt;script&gt;">&lt;b&gt;</p>',
    );
  });
});
