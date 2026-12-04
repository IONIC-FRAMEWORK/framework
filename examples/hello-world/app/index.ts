import { h } from "@ionicfw/runtime";

export const title = "Hello IONIC";

export default function Home() {
  return h(
    "main",
    null,
    h("h1", null, "Hello IONIC"),
    h("p", null, "Server-rendered with file-based routing."),
  );
}
