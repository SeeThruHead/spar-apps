import { Schema } from "effect"
import { Store } from "spar"
import { Listing, PriceUpdate } from "./server/Server.ts"

const Stock = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  startPrice: Schema.Int,
  price: Schema.Int,
})

export type Stock = typeof Stock.Type

const State = Schema.Struct({
  loaded: Schema.Boolean,
  stocks: Schema.Array(Stock),
  updates: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { loaded: false, stocks: [], updates: 0 }

const priced = (listing: Listing): Stock => ({ ...listing, price: listing.startPrice })

export class TickerStore extends Store.Tag<TickerStore>()("ticker/Stocks", {
  state: State,
  initialState,
  actions: {
    loaded: Store.action(
      Schema.Array(Listing),
      (state: State, listing: ReadonlyArray<Listing>): State => ({
        ...state,
        loaded: true,
        stocks: listing.map(priced),
      }),
    ),
    priceUpdated: Store.action(PriceUpdate, (state: State, update: PriceUpdate): State => ({
      ...state,
      stocks: state.stocks.map((stock, index) =>
        index === update.number - 1 ? { ...stock, price: stock.price + update.change } : stock,
      ),
      updates: state.updates + 1,
    })),
  },
  selectors: {
    loaded: Store.selector(Schema.Boolean, (state: State) => state.loaded),
    stocks: Store.selector(Schema.Array(Stock), (state: State) => state.stocks),
    updates: Store.selector(Schema.Int, (state: State) => state.updates),
  },
}) {}
