import { Schema } from "effect"
import { Store } from "spar"
import { Stock, Update } from "./stocks.ts"

const State = Schema.Struct({
  stocks: Schema.Array(Stock),
  received: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { stocks: [], received: 0 }

const moved = (state: State, update: typeof Update.Type): State => {
  const current = state.stocks[update.index]
  const stocks =
    current === undefined
      ? state.stocks
      : Store.withRow(state.stocks, update.index, {
          ...current,
          price: current.price + update.change,
        })
  return { stocks, received: state.received + 1 }
}

export class TickerStore extends Store.Tag<TickerStore>()("ticker/TickerStore", {
  state: State,
  initialState,
  actions: {
    loaded: Store.action(
      Schema.Array(Stock),
      (state: State, stocks): State => ({ ...state, stocks }),
    ),
    priced: Store.action(Update, moved),
  },
  selectors: {
    stocks: Store.selector(Schema.Array(Stock), (state: State) => state.stocks),
    received: Store.selector(Schema.Int, (state: State) => state.received),
    loaded: Store.selector(Schema.Boolean, (state: State) => state.stocks.length > 0),
  },
}) {}
