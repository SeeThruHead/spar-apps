import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({ updates: Schema.Int })

type State = typeof State.Type

const initialState: State = { updates: 0 }

export class FeedStore extends Store.Tag<FeedStore>()("ticker/Feed", {
  state: State,
  initialState,
  actions: {
    received: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      updates: state.updates + 1,
    })),
  },
  selectors: {
    updates: Store.selector(Schema.Int, (state: State) => state.updates),
  },
}) {}
