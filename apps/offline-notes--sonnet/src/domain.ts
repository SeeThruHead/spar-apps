import { Schema } from "effect"

export const Note = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  body: Schema.String,
})

export type Note = typeof Note.Type

export const Change = Schema.Struct({
  key: Schema.String,
  kind: Schema.Literals(["save", "delete"]),
  id: Schema.String,
  title: Schema.String,
  body: Schema.String,
})

export type Change = typeof Change.Type

export const startingNotes: ReadonlyArray<Note> = [
  { id: "n1", title: "Shopping", body: "Milk, eggs, bread" },
  { id: "n2", title: "Ideas", body: "Write a short story" },
]

export const applyChange = (notes: ReadonlyArray<Note>, change: Change): ReadonlyArray<Note> => {
  if (change.kind === "delete") return notes.filter((note) => note.id !== change.id)

  const next: Note = { id: change.id, title: change.title, body: change.body }

  return notes.some((note) => note.id === change.id)
    ? notes.map((note) => (note.id === change.id ? next : note))
    : [...notes, next]
}
