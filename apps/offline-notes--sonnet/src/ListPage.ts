import { Effect, Schema, pipe } from "effect"
import { Reactive, Router, UiState, View } from "spar"
import { NotesStore } from "./NotesStore.ts"
import type { Note } from "./domain.ts"
import { AlertView, ListPageView, NoteLinkView } from "./NotesViews.tsx"
import { noteRoute } from "./routes.ts"

export const ListPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* NotesStore
    const router = yield* Router.Router
    const title = yield* UiState.make("title", Schema.String, "")
    const body = yield* UiState.make("body", Schema.String, "")
    const problem = yield* UiState.make("problem", Schema.String, "")

    const submit = Effect.gen(function* () {
      const typed = (yield* title.get).trim()
      const text = yield* body.get

      if (typed === "") {
        yield* UiState.set(problem, "Title is required")
        return
      }

      yield* store.commands.added({ title: typed, body: text })
      yield* UiState.set(problem, "")
      yield* UiState.set(title, "")
      yield* UiState.set(body, "")
    })

    return {
      items: yield* pipe(
        store.select.notes,
        Reactive.mapBy(
          (note: Note) => note.id,
          NoteLinkView,
          (note, id) => ({
            title: Reactive.map(note, (now) => now.title),
            link: router.link(noteRoute, { id }),
          }),
        ),
      ),
      title,
      body,
      alert: yield* pipe(
        Reactive.map(problem, (now) => now !== ""),
        Reactive.when(AlertView, { message: problem }),
      ),
      onTitle: (value: string) => UiState.set(title, value),
      onBody: (value: string) => UiState.set(body, value),
      onSubmit: submit,
    }
  }),
)(ListPageView)
