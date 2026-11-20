import { Schema } from "effect"
import { Store } from "spar"
import { PriceMove } from "./stocks.ts"

const State = Schema.Struct({
  updates: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { updates: 0 }

export class FeedStore extends Store.Tag<FeedStore>()("ticker/Feed", {
  state: State,
  initialState,
  actions: {
    priceMoved: Store.action(PriceMove, (state: State): State => ({
      ...state,
      updates: state.updates + 1,
    })),
  },
  selectors: {
    updates: Store.selector(Schema.Int, (state: State) => state.updates),
  },
}) {}
