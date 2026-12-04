import { h } from "@ionicfw/runtime";
import { listNotes } from "../_db.js";

export const title = "Notes";

export default async function NotesPage() {
  const notes = await listNotes();
  return h(
    "main",
    null,
    h("h1", null, "Notes"),
    h(
      "ul",
      null,
      ...notes.map((n) => h("li", { key: n.id }, h("a", { href: `/notes/${n.id}` }, n.title))),
    ),
  );
}
