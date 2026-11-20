import { Effect, Schema, pipe } from "effect"
import { Form, Reactive, View } from "spar"
import { NotesStore } from "./NotesStore.ts"
import { NoteRowView, NotesView } from "./NotesView.tsx"

const noteProblem = (text: string): true | string => {
  const trimmed = text.trim()
  return trimmed.length === 0
    ? "Note cannot be empty"
    : trimmed.length > 80
      ? "Note must be 80 characters or fewer"
      : true
}

const Draft = Schema.Struct({
  text: Schema.String.check(Schema.makeFilter(noteProblem)),
})

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* NotesStore
    const form = yield* Form.make(Draft, { text: "" })

    return {
      count: store.select.count,
      empty: Reactive.map(store.select.count, (count) => (count === 0 ? "No notes yet." : "")),
      rows: yield* pipe(
        store.select.notes,
        Reactive.mapBy(
          (text: string) => text,
          NoteRowView,
          (_note, text) => ({ text, onDelete: store.commands.deleted(text) }),
        ),
      ),
      field: form.field("text"),
      busy: form.submitting,
      onSubmit: form.submitThen(
        ({ text }) =>
          Effect.gen(function* () {
            const trimmed = text.trim()
            const state = yield* store.state.get

            if (state.notes.includes(trimmed)) {
              return yield* Effect.fail(
                new Form.Rejected({
                  message: "That note is already on the list",
                  fields: { text: "That note is already on the list" },
                }),
              )
            }

            return yield* store.commands.added(trimmed)
          }),
        form.reset,
      ),
    }
  }),
)(NotesView)
