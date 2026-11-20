import { Effect, Stream } from "effect"
import { Router, View } from "spar"
import { ListPage } from "./ListPage.ts"
import { NotePage } from "./NotePage.ts"
import { NotesStore } from "./NotesStore.ts"
import { MissingPageView, ShellView } from "./NotesViews.tsx"
import { SendStore } from "./SendStore.ts"
import { ServerStore } from "./server/ServerStore.ts"
import { Status } from "./Status.ts"
import { home, noteRoute } from "./routes.ts"

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const notes = yield* NotesStore
    const server = yield* ServerStore
    const sender = yield* SendStore

    const wake = (force: boolean) => Effect.ignore(sender.commands.woke({ force }))

    yield* Effect.forkScoped(Stream.runForEach(notes.select.waiting.changes, () => wake(false)))
    yield* Effect.forkScoped(
      Stream.runForEach(
        Stream.filter(server.select.online.changes, (online) => online),
        () => wake(true),
      ),
    )

    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, ListPage), Router.on(noteRoute, NotePage)],
        otherwise: MissingPageView,
      }),
      status: yield* View.child(Status, {}),
    }
  }),
)(ShellView)
