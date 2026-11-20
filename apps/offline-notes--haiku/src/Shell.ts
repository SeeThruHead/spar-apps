import { Effect, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import { ListPage } from "./ListPage.ts"
import { NotePage } from "./NotePage.ts"
import { NotesStore } from "./NotesStore.ts"
import { ServerNote, ServerStore } from "./server/ServerStore.ts"
import { homeRoute, noteRoute } from "./routes.ts"
import { MissingView, ServerNoteView, ShellView } from "./ShellView.tsx"

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const notes = yield* NotesStore
    const server = yield* ServerStore

    yield* notes.commands.sessionStarted()

    const serverNotes = yield* pipe(
      server.select.notes,
      Reactive.mapBy(
        (note: ServerNote) => note.id,
        ServerNoteView,
        (note) => ({ text: Reactive.map(note, (now) => `${now.title}: ${now.body}`) }),
      ),
    )

    const toggle = Effect.flatMap(server.state.get, (now) =>
      now.online
        ? server.commands.switchedOff()
        : Effect.andThen(server.commands.switchedOn(), notes.commands.wentOnline()),
    )

    return {
      waiting: Reactive.map(notes.select.waiting, String),
      toggleLabel: Reactive.map(server.select.online, (online) =>
        online ? "Go offline" : "Go online",
      ),
      onToggle: toggle,
      serverCount: Reactive.map(server.select.notes, (all) => String(all.length)),
      serverCalls: Reactive.map(server.select.calls, String),
      serverNotes,
      page: yield* Router.outlet({
        routes: [Router.on(homeRoute, ListPage), Router.on(noteRoute, NotePage)],
        otherwise: MissingView,
      }),
    }
  }),
)(ShellView)
