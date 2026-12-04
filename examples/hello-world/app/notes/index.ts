import { h } from "@ionicfw/runtime";
import { notes } from "../_data.js";

export const title = "Notes";

export default function NotesPage() {
  return h(
    "main",
    null,
    h("h1", null, "Notes"),
    h(
      "ul",
      null,
      ...[...notes.values()].map((n) =>
        h("li", { key: n.id }, h("a", { href: `/notes/${n.id}` }, n.title)),
      ),
    ),
  );
}
