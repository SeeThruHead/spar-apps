import { Effect, Schema, pipe } from "effect"
import { Form, Reactive, Router, View } from "spar"
import { Draft } from "./Draft.ts"
import { NoteEditorView, NotePageView } from "./NotePageView.tsx"
import { NotesStore } from "./NotesStore.ts"
import { homeRoute } from "./routes.ts"

const NoteEditor = View.taking(
  { id: Schema.String, title: Schema.String, body: Schema.String },
  Effect.fnUntraced(function* ({ id, title, body }) {
    const notes = yield* NotesStore
    const router = yield* Router.Router
    const form = yield* Form.make(Draft, { title, body })

    return {
      titleField: form.field("title"),
      bodyField: form.field("body"),
      onSave: form.submit(({ title: nextTitle, body: nextBody }) =>
        notes.commands.noteSaved({ id, title: nextTitle.trim(), body: nextBody }),
      ),
      onDelete: Effect.andThen(notes.commands.noteDeleted({ id }), router.go(homeRoute, {})),
    }
  }),
)(NoteEditorView)

export const NotePage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const notes = yield* NotesStore
    const router = yield* Router.Router
    const now = yield* notes.state.get
    const found = now.notes.find((note) => note.id === id)

    return {
      heading: Reactive.map(
        notes.select.notes,
        (all) => all.find((note) => note.id === id)?.title ?? "Note not found",
      ),
      editor: yield* pipe(
        Reactive.map(notes.select.notes, (all) => all.some((note) => note.id === id)),
        Reactive.when(NoteEditor, {
          id,
          title: found?.title ?? "",
          body: found?.body ?? "",
        }),
      ),
      back: router.link(homeRoute, {}),
    }
  }),
)(NotePageView)
