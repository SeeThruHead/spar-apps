import { Effect, Option, Schema, pipe } from "effect"
import { Form, Props, Reactive, View } from "spar"
import { NotesStore } from "./NotesStore.ts"
import { AlertView, EmptyView, NoteRowView, NotesView } from "./NotesView.tsx"

const Draft = Schema.Struct({ text: Schema.String })

const Empty = View.connect(() => Effect.succeed({}))(EmptyView)

const Alert = View.taking(
  { message: Props.Reactive(Schema.String) },
  ({ message }) => Effect.succeed({ message }),
)(AlertView)

const Row = View.taking(
  { text: Schema.String },
  Effect.fnUntraced(function* ({ text }) {
    const store = yield* NotesStore

    return { text, onDelete: store.commands.deleted(text) }
  }),
)(NoteRowView)

export const Notes = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* NotesStore
    const form = yield* Form.make(Draft, { text: "" })

    const submit = Effect.fnUntraced(function* ({ text }: typeof Draft.Type) {
      yield* store.commands.added(text)
      const refused = yield* store.refused.get

      yield* Option.match(refused, {
        onNone: () => form.reset,
        onSome: () => Effect.void,
      })
    })

    const reason = Reactive.map(store.refused, (refused) =>
      Option.match(refused, { onNone: () => "", onSome: (found) => found.reason }),
    )

    return {
      count: store.select.count,
      notes: yield* pipe(
        store.select.notes,
        Reactive.mapBy(
          (note: string) => note,
          Row,
          (_note, key) => ({ text: key }),
        ),
      ),
      empty: yield* pipe(store.select.empty, Reactive.when(Empty, {})),
      alert: yield* pipe(
        Reactive.map(store.refused, Option.isSome),
        Reactive.when(Alert, { message: reason }),
      ),
      field: form.field("text"),
      busy: form.submitting,
      onSubmit: form.submit(submit),
    }
  }),
)(NotesView)
