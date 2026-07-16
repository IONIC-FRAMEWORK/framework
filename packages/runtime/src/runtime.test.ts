import { signal } from "@ionicfw/signals";
import { afterEach, describe, expect, it } from "vitest";
import {
  createApp,
  h,
  Fragment,
  renderToString,
  mount,
  unmount,
} from "./index.js";

describe("@ionicfw/runtime", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("renders host elements into the document", () => {
    const root = document.createElement("div");
    document.body.appendChild(root);
    createApp(h("h1", { className: "title" }, "Hello"), { root });
    expect(root.innerHTML).toBe('<h1 class="title">Hello</h1>');
  });

  it("updates text reactively without remounting the element", () => {
    const count = signal(0);
    const root = document.createElement("div");
    document.body.appendChild(root);

    createApp(
      () => h("button", {
        onClick: () => {
          count.value++;
        },
      }, () => `Count: ${count.value}`),
      { root },
    );

    const button = root.querySelector("button")!;
    expect(button.textContent).toBe("Count: 0");
    button.dispatchEvent(new MouseEvent("click"));
    expect(button.textContent).toBe("Count: 1");
    button.dispatchEvent(new MouseEvent("click"));
    expect(button.textContent).toBe("Count: 2");
  });

  it("reconciles keyed lists", () => {
    const items = signal([
      { id: "a", label: "A" },
      { id: "b", label: "B" },
    ]);
    const root = document.createElement("div");
    document.body.appendChild(root);

    createApp(
      () =>
        h(
          "ul",
          null,
          () =>
            items.value.map((item) =>
              h("li", { key: item.id }, item.label),
            ),
        ),
      { root },
    );

    expect([...root.querySelectorAll("li")].map((li) => li.textContent)).toEqual([
      "A",
      "B",
    ]);

    items.value = [
      { id: "b", label: "B" },
      { id: "a", label: "A" },
      { id: "c", label: "C" },
    ];

    expect([...root.querySelectorAll("li")].map((li) => li.textContent)).toEqual([
      "B",
      "A",
      "C",
    ]);
  });

  it("unmount disposes reactive effects", () => {
    const n = signal(0);
    let reads = 0;
    const root = document.createElement("div");
    document.body.appendChild(root);

    const app = createApp(
      () =>
        h("span", null, () => {
          reads++;
          return String(n.value);
        }),
      { root },
    );

    expect(root.textContent).toBe("0");
    const readsAfterMount = reads;
    app.unmount();
    n.value = 1;
    expect(reads).toBe(readsAfterMount);
  });

  it("renderToString escapes HTML and skips listeners", () => {
    const html = renderToString(
      h(
        "div",
        { className: "box", onClick: () => undefined, title: `<ok>` },
        h("span", null, `A&B`),
      ),
    );
    expect(html).toBe('<div class="box" title="&lt;ok&gt;"><span>A&amp;B</span></div>');
  });

  it("supports components and fragments", () => {
    function Card(props: { title: string; children?: unknown }) {
      return h(
        "section",
        null,
        h("h2", null, props.title),
        h(Fragment, null, props.children as never),
      );
    }

    const html = renderToString(h(Card, { title: "Hi" }, "Body"));
    expect(html).toBe("<section><h2>Hi</h2>Body</section>");
  });

  it("mount/unmount works against an arbitrary parent", () => {
    const parent = document.createElement("div");
    const node = mount(h("p", null, "x"), parent);
    expect(parent.innerHTML).toBe("<p>x</p>");
    unmount(node);
    expect(parent.innerHTML).toBe("");
  });
});
