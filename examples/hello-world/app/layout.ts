import { h, type Child } from "@ionicfw/runtime";

export default function Layout(props: { children?: Child }) {
  return h(
    "div",
    { class: "shell" },
    h("nav", null, h("a", { href: "/" }, "Home"), " · ", h("a", { href: "/notes" }, "Notes")),
    props.children,
  );
}
