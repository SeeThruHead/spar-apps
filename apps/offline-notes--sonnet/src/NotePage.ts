import { Effect, Schema, pipe } from "effect"
import { Reactive, Router, UiState, View } from "spar"
import { NotesStore } from "./NotesStore.ts"
import { AlertView, EditNoteView, NoteMissingView, NotePageView } from "./NotesViews.tsx"
import { home } from "./routes.ts"

const EditNote = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* NotesStore
    const router = yield* Router.Router
    const current = (yield* store.select.notes.get).find((note) => note.id === id)
    const title = yield* UiState.make("title", Schema.String, current?.title ?? "")
    const body = yield* UiState.make("body", Schema.String, current?.body ?? "")
    const problem = yield* UiState.make("problem", Schema.String, "")

    const save = Effect.gen(function* () {
      const typed = (yield* title.get).trim()
      const text = yield* body.get

      if (typed === "") {
        yield* UiState.set(problem, "Title is required")
        return
      }

      yield* store.commands.saved({ id, title: typed, body: text })
      yield* UiState.set(problem, "")
    })

    const remove = Effect.gen(function* () {
      yield* store.commands.deleted({ id })
      yield* router.go(home, {})
    })

    return {
      heading: Reactive.map(
        store.select.notes,
        (notes) => notes.find((note) => note.id === id)?.title ?? "",
      ),
      title,
      body,
      alert: yield* pipe(
        Reactive.map(problem, (now) => now !== ""),
        Reactive.when(AlertView, { message: problem }),
      ),
      onTitle: (value: string) => UiState.set(title, value),
      onBody: (value: string) => UiState.set(body, value),
      onSave: save,
      onDelete: remove,
      back: router.link(home, {}),
    }
  }),
)(EditNoteView)

const NoteMissing = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return { back: router.link(home, {}) }
  }),
)(NoteMissingView)

export const NotePage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const store = yield* NotesStore
    const found = (yield* store.select.notes.get).some((note) => note.id === id)

    return {
      editor: yield* pipe(Reactive.succeed(found), Reactive.when(EditNote, { id })),
      missing: yield* pipe(Reactive.succeed(!found), Reactive.when(NoteMissing, {})),
    }
  }),
)(NotePageView)
