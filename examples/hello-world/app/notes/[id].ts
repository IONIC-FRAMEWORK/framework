import { h } from "@ionicfw/runtime";
import { notes } from "../_data.js";

export const title = "Note";

export default function NotePage(props: { params: Record<string, string | string[]> }) {
  const note = notes.get(String(props.params.id));
  if (!note) return h("main", null, h("h1", null, "Note not found"));
  return h("main", null, h("h1", null, note.title), h("p", null, note.body));
}
