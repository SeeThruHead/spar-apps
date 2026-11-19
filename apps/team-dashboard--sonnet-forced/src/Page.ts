import { Effect, Schema, pipe } from "effect"
import { Reactive, UiState, View } from "spar"
import { Dashboard } from "./Dashboard.ts"
import { PageView } from "./DashboardView.tsx"

export const Page = View.connect(
  Effect.fnUntraced(function* () {
    const round = yield* UiState.make("round", Schema.Int, 0)

    return {
      content: yield* pipe(
        Reactive.map(round, (now) => [now]),
        Reactive.mapBy(
          (now: number) => String(now),
          Dashboard,
          (now) => ({ round: now }),
        ),
      ),
      onRefresh: UiState.update(round, (now) => now + 1),
    }
  }),
)(PageView)
