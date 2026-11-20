import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { CardQuery } from "./CardQuery.ts"
import { CardView, DetailsView, LoadingView } from "./CardView.tsx"
import { nameOf } from "./people.ts"

export const OpenCard = View.taking(
  { id: Props.Reactive(Schema.Int) },
  Effect.fnUntraced(function* ({ id }) {
    const card = yield* CardQuery.ask(id)

    const loading = yield* pipe(
      Reactive.map(card.value, (now) => now === null),
      Reactive.when(LoadingView, {}),
    )

    const details = yield* pipe(
      Reactive.map(card.value, (now) => now !== null),
      Reactive.when(DetailsView, {
        name: Reactive.map(id, (now) => nameOf(now)),
        emailLine: Reactive.map(card.value, (now) => `Email: ${now?.email ?? ""}`),
        teamLine: Reactive.map(card.value, (now) => `Team: ${now?.team ?? ""}`),
        officeLine: Reactive.map(card.value, (now) => `Office: ${now?.office ?? ""}`),
      }),
    )

    return {
      label: Reactive.map(id, (now) => `${nameOf(now)} card`),
      loading,
      details,
    }
  }),
)(CardView)
