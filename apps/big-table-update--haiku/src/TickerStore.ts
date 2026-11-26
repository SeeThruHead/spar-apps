import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Listing, Market, PriceUpdate } from "./server/Market.ts"

export const Row = Schema.Struct({
  number: Schema.Int,
  symbol: Schema.String,
  name: Schema.String,
  startCents: Schema.Int,
  priceCents: Schema.Int,
})

export type Row = typeof Row.Type

const State = Schema.Struct({
  stocks: Schema.Array(Row),
  updates: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { stocks: [], updates: 0 }

export class TickerStore extends Store.Tag<TickerStore>()("ticker/TickerStore", {
  state: State,
  initialState,
  actions: {
    priceChanged: Store.action(PriceUpdate, (state: State, update): State => ({
      stocks: state.stocks.map((stock) =>
        stock.number === update.number
          ? { ...stock, priceCents: stock.priceCents + update.change }
          : stock,
      ),
      updates: state.updates + 1,
    })),
  },
  selectors: {
    live: Store.selector(Schema.Boolean, (state: State) => state.stocks.length > 0),
    updates: Store.selector(Schema.Int, (state: State) => state.updates),
    stocks: Store.selector(Schema.Array(Row), (state: State) => state.stocks),
  },
  tasks: {
    load: Store.task(Schema.Void, {
      result: Schema.Array(Listing),
      run: (_: void) => Effect.flatMap(Market, (market) => market.getStocks),
      finish: (state: State, listings: ReadonlyArray<Listing>): State => ({
        stocks: listings.map((listing) => ({ ...listing, priceCents: listing.startCents })),
        updates: state.updates,
      }),
      mode: "switch",
    }),
  },
}) {}
