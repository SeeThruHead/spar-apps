import { Effect, Stream, pipe } from "effect"
import { Reactive, View } from "spar"
import { AlertView } from "./AlertView.tsx"
import { PollStore } from "./PollStore.ts"
import { PollView } from "./PollView.tsx"
import { ResultRow } from "./ResultRow.ts"
import type { Row } from "./poll.ts"
import { Server } from "./server/Server.ts"

const AlertNote = View.connect(
  Effect.fnUntraced(function* () {
    return {}
  }),
)(AlertView)

export const Poll = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PollStore
    const server = yield* Server

    yield* Effect.forkScoped(Stream.runForEach(server.results, store.commands.received))

    return {
      yourVote: store.select.yourVote,
      busy: store.select.busy,
      alert: yield* pipe(store.select.alert, Reactive.when(AlertNote, {})),
      total: store.select.total,
      rows: yield* pipe(
        store.select.rows,
        Reactive.mapBy(
          (row: Row) => row.name,
          ResultRow,
          (item) => ({ item }),
        ),
      ),
      onVote: store.commands.voteRequested,
    }
  }),
)(PollView)
