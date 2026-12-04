import { h } from "@ionicfw/runtime";
import { getNote } from "../_db.js";

export const title = "Note";

export default async function NotePage(props: {
  params: Record<string, string | string[] | undefined>;
}) {
  const id = Number(props.params["id"]);
  const note = Number.isInteger(id) ? await getNote(id) : null;
  if (!note) return h("main", null, h("h1", null, "Note not found"));
  return h(
    "main",
    null,
    h("h1", null, note.title),
    h("p", null, note.body),
    h("small", null, `by ${note.author}`),
  );
}
