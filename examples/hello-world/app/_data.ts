export interface Note {
  readonly id: string;
  readonly title: string;
  readonly body: string;
}

/** In-memory store — resets on restart. See docs/guides/database.md for @ionicfw/database. */
export const notes = new Map<string, Note>([
  ["1", { id: "1", title: "Welcome", body: "Rendered on the server by IONIC." }],
  ["2", { id: "2", title: "Routing", body: "File paths become URLs." }],
]);
