import { describe, expect, it, vi } from "vitest";
import { createMemoryHistory } from "../history/history.js";
import { parseRoutesFromFiles } from "../parse/file-path.js";
import { createRouter } from "./router.js";

describe("createRouter", () => {
  const files = [
    "page.tsx",
    "about.tsx",
    "dashboard/users.tsx",
    "users/[id].tsx",
    "login.tsx",
  ];

  function setup(extra?: {
    guards?: boolean;
    redirect?: boolean;
    lazy?: boolean;
  }) {
    const history = createMemoryHistory("/");
    let routes = parseRoutesFromFiles(files);

    if (extra?.redirect) {
      routes = routes.map((r) =>
        r.path === "/login"
          ? { ...r, redirect: "/dashboard/users" }
          : r,
      );
    }

    if (extra?.lazy) {
      routes = routes.map((r) =>
        r.path === "/about"
          ? {
              ...r,
              lazy: async () => ({
                default: "About",
                meta: { title: "About Us", description: "About page" },
              }),
            }
          : r,
      );
    }

    const nf = {
      path: "/__404",
      file: "__404.tsx",
      segments: [
        { kind: "static" as const, value: "__404" },
      ],
      score: 0,
      layouts: [] as string[],
      groups: [] as string[],
    };

    const router = createRouter({
      routes,
      history,
      notFound: nf,
    });

    return { router, history };
  }

  it("push / back / params / current", async () => {
    const { router } = setup();
    const result = await router.push("/users/42");
    expect(result.ok).toBe(true);
    expect(router.params()).toEqual({ id: "42" });
    expect(router.current().match?.route.path).toBe("/users/:id");
    expect(router.current().location.pathname).toBe("/users/42");

    await router.push("/about");
    expect(router.current().location.pathname).toBe("/about");
    router.back();
    // memory history pop is async via listen
    await vi.waitFor(() => {
      expect(router.current().location.pathname).toBe("/users/42");
    });
  });

  it("replace does not stack history for subsequent back incorrectly", async () => {
    const { router, history } = setup();
    await router.push("/about");
    await router.replace("/dashboard/users");
    expect(history.location.pathname).toBe("/dashboard/users");
  });

  it("runs beforeEach / afterEach hooks", async () => {
    const { router } = setup();
    const before = vi.fn();
    const after = vi.fn();
    router.beforeEach(before);
    router.afterEach(after);
    await router.push("/about");
    expect(before).toHaveBeenCalled();
    expect(after).toHaveBeenCalled();
  });

  it("cancel via beforeEach", async () => {
    const { router } = setup();
    router.beforeEach(() => false);
    const res = await router.push("/about");
    expect(res.cancelled).toBe(true);
    expect(router.current().location.pathname).toBe("/");
  });

  it("redirect via beforeEach", async () => {
    const { router } = setup();
    router.beforeEach((ctx) => {
      if (ctx.location.pathname === "/about") {
        return { redirect: "/dashboard/users" };
      }
    });
    await router.push("/about");
    expect(router.current().location.pathname).toBe("/dashboard/users");
  });

  it("route record redirect", async () => {
    const { router } = setup({ redirect: true });
    await router.push("/login");
    expect(router.current().location.pathname).toBe("/dashboard/users");
  });

  it("route guards", async () => {
    const history = createMemoryHistory("/");
    const routes = parseRoutesFromFiles(files).map((r) =>
      r.path === "/dashboard/users"
        ? {
            ...r,
            guard: () => ({ redirect: "/login" }) as const,
          }
        : r,
    );
    const router = createRouter({ routes, history });
    await router.push("/dashboard/users");
    expect(router.current().location.pathname).toBe("/login");
  });

  it("middleware can short-circuit", async () => {
    const history = createMemoryHistory("/");
    const routes = parseRoutesFromFiles(files).map((r) =>
      r.path === "/about"
        ? {
            ...r,
            middleware: [
              async () => ({
                ok: false,
                match: null,
                cancelled: true,
                reason: "blocked",
              }),
            ],
          }
        : r,
    );
    const router = createRouter({ routes, history });
    const res = await router.push("/about");
    expect(res.cancelled).toBe(true);
    expect(res.reason).toBe("blocked");
  });

  it("lazy loading + metadata", async () => {
    const { router } = setup({ lazy: true });
    const res = await router.push("/about");
    expect(res.ok).toBe(true);
    expect(res.match?.route.module?.default).toBe("About");
    expect(res.match?.route.meta?.title).toBe("About Us");
  });

  it("prefetch loads lazy module", async () => {
    const { router } = setup({ lazy: true });
    await router.prefetch("/about");
    const about = router.list().find((r) => r.path === "/about");
    expect(about?.module?.default).toBe("About");
  });

  it("uses notFound fallback", () => {
    const { router } = setup();
    const m = router.match("/does-not-exist");
    expect(m?.route.path).toBe("/__404");
  });

  it("list returns routes", () => {
    const { router } = setup();
    expect(router.list().length).toBeGreaterThan(0);
  });

  it("destroy stops further navigation", async () => {
    const { router } = setup();
    router.destroy();
    const res = await router.push("/about");
    expect(res.cancelled).toBe(true);
  });
});
