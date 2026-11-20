import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { PollStore } from "./PollStore.ts"
import { Row } from "./PollModel.ts"
import { AlertView, PollView, ResultRowView } from "./PollView.tsx"

const refusedText = "You have already voted. Only your first vote counts."

export const Poll = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* PollStore

    yield* store.commands.opened()

    const rows = yield* pipe(
      store.select.rows,
      Reactive.mapBy(
        (row: Row) => row.choice,
        ResultRowView,
        (row) => ({
          choice: Reactive.map(row, (now) => String(now.choice)),
          text: Reactive.map(row, (now) => now.text),
          percent: Reactive.map(row, (now) => String(now.percent)),
          bar: Reactive.map(row, (now) => now.bar),
        }),
      ),
    )

    const alert = yield* pipe(
      store.select.refused,
      Reactive.when(AlertView, { message: refusedText }),
    )

    return {
      status: store.select.status,
      voting: store.select.voting,
      total: store.select.total,
      rows,
      alert,
      onVote: store.commands.voteStarted,
    }
  }),
)(PollView)
