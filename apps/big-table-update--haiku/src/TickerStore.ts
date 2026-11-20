import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Market } from "./server/Market.ts"
import { Listing, Update } from "./stocks.ts"

const Stock = Schema.Struct({
  symbol: Schema.String,
  name: Schema.String,
  startPrice: Schema.Int,
  price: Schema.Int,
})

type Stock = typeof Stock.Type

const State = Schema.Struct({
  stocks: Schema.Array(Stock),
  started: Schema.Boolean,
  live: Schema.Boolean,
  updates: Schema.Int,
  filter: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  stocks: [],
  started: false,
  live: false,
  updates: 0,
  filter: "",
}

const needleOf = (filter: string): string => filter.trim().toLowerCase()

const matches = (stock: Stock, needle: string): boolean =>
  stock.symbol.toLowerCase().includes(needle) || stock.name.toLowerCase().includes(needle)

const shownOf = (state: State): ReadonlyArray<Stock> =>
  state.stocks.filter((stock) => matches(stock, needleOf(state.filter)))

export class TickerStore extends Store.Tag<TickerStore>()("ticker/TickerStore", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, started: true }),
      (state) => (state.started ? "The price feed has already started" : null),
    ),
    loaded: Store.action(
      Schema.Array(Listing),
      (state: State, listings: ReadonlyArray<Listing>): State => ({
        ...state,
        live: true,
        stocks: listings.map((listing) => ({ ...listing, price: listing.startPrice })),
      }),
    ),
    priceUpdated: Store.action(
      Update,
      (state: State, { position, delta }: Update): State => ({
        ...state,
        updates: state.updates + 1,
        stocks: state.stocks.map((stock, index) =>
          index + 1 === position ? { ...stock, price: stock.price + delta } : stock,
        ),
      }),
    ),
    filterChanged: Store.action(
      Schema.String,
      (state: State, filter: string): State => ({ ...state, filter }),
    ),
  },
  selectors: {
    status: Store.selector(Schema.String, (state: State) =>
      state.live ? "Live" : "Loading stocks…",
    ),
    updates: Store.selector(Schema.Int, (state: State) => state.updates),
    shown: Store.selector(Schema.Array(Stock), (state: State) => shownOf(state)),
    count: Store.selector(Schema.Int, (state: State) => shownOf(state).length),
    noMatch: Store.selector(
      Schema.Boolean,
      (state: State) => state.live && shownOf(state).length === 0,
    ),
  },
}) {}

export const feeds = Store.after(
  TickerStore.actions.opened,
  (_payload, _state: State, send) => {
    const pump = (k: number): Effect.Effect<void, never, Market> =>
      Effect.gen(function* () {
        const market = yield* Market
        const update = yield* market.tick(k)

        yield* send(TickerStore.actions.priceUpdated, update)
        yield* pump(k + 1)
      })

    return Effect.gen(function* () {
      const market = yield* Market
      const listed = yield* market.getStocks

      yield* send(TickerStore.actions.loaded, listed)
      yield* pump(1)
    })
  },
)
