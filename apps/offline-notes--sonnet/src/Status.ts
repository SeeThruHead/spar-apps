import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { NotesStore } from "./NotesStore.ts"
import type { Note } from "./domain.ts"
import { ServerStore } from "./server/ServerStore.ts"
import { ServerNoteView, StatusView } from "./NotesViews.tsx"

export const Status = View.connect(
  Effect.fnUntraced(function* () {
    const notes = yield* NotesStore
    const server = yield* ServerStore

    return {
      waiting: notes.select.waiting,
      toggleLabel: server.select.toggleLabel,
      onToggle: server.commands.toggled(),
      count: server.select.count,
      calls: server.select.calls,
      items: yield* pipe(
        server.select.notes,
        Reactive.mapBy(
          (note: Note) => note.id,
          ServerNoteView,
          (note) => ({ text: Reactive.map(note, (now) => `${now.title}: ${now.body}`) }),
        ),
      ),
    }
  }),
)(StatusView)
