import { Effect, pipe, Schema } from "effect"
import { Props, Query, Reactive, View } from "spar"
import { CardView, DetailsView, LoadingView } from "./CardView.tsx"
import { CardDetails, CardUnavailable, fullName } from "./People.ts"
import { Server } from "./server/Server.ts"

export class CardQuery extends Query.Tag<CardQuery>()("directory/Card", {
  input: Schema.Int,
  success: CardDetails,
  failure: CardUnavailable,
  load: (id) => Effect.flatMap(Effect.service(Server), (server) => server.getCard(id)),
  staleAfter: "5 minutes",
}) {}

export const Card = View.taking(
  { id: Props.Reactive(Schema.Int) },
  Effect.fnUntraced(function* ({ id }) {
    const card = yield* CardQuery.ask(id)

    return {
      label: Reactive.map(id, (now) => `${fullName(now)} card`),
      loading: yield* pipe(
        Reactive.map(card.value, (found) => found === null),
        Reactive.when(LoadingView, {}),
      ),
      details: yield* pipe(
        Reactive.map(card.value, (found) => found !== null),
        Reactive.when(DetailsView, {
          name: Reactive.map(card.value, (found) => found?.name ?? ""),
          email: Reactive.map(card.value, (found) => `Email: ${found?.email ?? ""}`),
          team: Reactive.map(card.value, (found) => `Team: ${found?.team ?? ""}`),
          office: Reactive.map(card.value, (found) => `Office: ${found?.office ?? ""}`),
        }),
      ),
    }
  }),
)(CardView)
