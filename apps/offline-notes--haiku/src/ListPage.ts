import { Effect, pipe } from "effect"
import { Form, Reactive, Router, View } from "spar"
import { Draft } from "./Draft.ts"
import { ListPageView, NoteRowView } from "./ListPageView.tsx"
import { Note, NotesStore } from "./NotesStore.ts"
import { noteRoute } from "./routes.ts"

export const ListPage = View.connect(
  Effect.fnUntraced(function* () {
    const notes = yield* NotesStore
    const router = yield* Router.Router
    const form = yield* Form.make(Draft, { title: "", body: "" })

    return {
      rows: yield* pipe(
        notes.select.notes,
        Reactive.mapBy(
          (note: Note) => note.id,
          NoteRowView,
          (note, id) => ({
            title: Reactive.map(note, (now) => now.title),
            link: router.link(noteRoute, { id }),
          }),
        ),
      ),
      titleField: form.field("title"),
      bodyField: form.field("body"),
      onSubmit: form.submitThen(
        ({ title, body }) => notes.commands.noteAdded({ title: title.trim(), body }),
        form.reset,
      ),
    }
  }),
)(ListPageView)
