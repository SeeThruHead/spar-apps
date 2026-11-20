import { Schema } from "effect"
import { Store } from "spar"

const State = Schema.Struct({ count: Schema.Finite })

type State = typeof State.Type

const initialState: State = { count: 0 }

export class BasketStore extends Store.Tag<BasketStore>()("shop/Basket", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Schema.Void, (state: State): State => ({ count: state.count + 1 })),
  },
  selectors: {
    count: Store.selector(Schema.Finite, (state: State) => state.count),
  },
}) {}
