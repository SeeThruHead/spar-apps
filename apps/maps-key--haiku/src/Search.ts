import { Effect, Schema } from "effect"
import { Query, Store } from "spar"
import { Answer, accountKey } from "./atlas.ts"
import { Atlas } from "./server/Atlas.ts"

const Request = Schema.Struct({ address: Schema.String, search: Schema.Int })

const State = Schema.Struct({
  searches: Schema.Int,
  request: Schema.NullOr(Request),
  problem: Schema.NullOr(Schema.String),
})

type State = typeof State.Type

const initialState: State = { searches: 0, request: null, problem: null }

const searched = (state: State, address: string): State => {
  const text = address.trim()

  return text === ""
    ? { searches: state.searches, request: null, problem: "Enter an address" }
    : {
        searches: state.searches + 1,
        request: { address: text, search: state.searches + 1 },
        problem: null,
      }
}

export class SearchStore extends Store.Tag<SearchStore>()("locator/Search", {
  state: State,
  initialState,
  actions: {
    searched: Store.action(
      Schema.Struct({ address: Schema.String }),
      (state: State, { address }): State => searched(state, address),
    ),
  },
  selectors: {
    request: Store.selector(Schema.NullOr(Request), (state: State) => state.request),
    problem: Store.selector(Schema.NullOr(Schema.String), (state: State) => state.problem),
  },
}) {}

export class GeocodeQuery extends Query.Tag<GeocodeQuery>()("locator/Geocode", {
  input: Request,
  success: Answer,
  failure: Schema.String,
  load: (request) =>
    Effect.flatMap(Effect.service(Atlas), (atlas) => atlas.geocode(request.address, accountKey)),
}) {}
