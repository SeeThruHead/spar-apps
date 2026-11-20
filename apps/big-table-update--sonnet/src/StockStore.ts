import { Effect, Schema, Stream } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"
import { Listed, Stock, Tick, matches } from "./stocks.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["idle", "loading", "live"]),
  stocks: Schema.Array(Stock),
  updates: Schema.Int,
  filter: Schema.String,
})

type State = typeof State.Type

const initialState: State = { phase: "idle", stocks: [], updates: 0, filter: "" }

const shown = (state: State): ReadonlyArray<Stock> =>
  state.stocks.filter((stock) => matches(stock, state.filter))

export class StockStore extends Store.Tag<StockStore>()("stocks/Stocks", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "loading" }),
      (state) => (state.phase === "idle" ? null : "Already opened"),
    ),
    loaded: Store.action(
      Schema.Array(Listed),
      (state: State, listed: ReadonlyArray<Listed>): State => ({
        ...state,
        phase: "live",
        stocks: listed.map((item) => ({ ...item, start: item.price })),
      }),
    ),
    priceChanged: Store.action(
      Tick,
      (state: State, tick: Tick): State => ({
        ...state,
        updates: state.updates + 1,
        stocks: state.stocks.map((stock, index) =>
          index === tick.n - 1
            ? { ...stock, price: stock.price + (tick.k % 2 === 1 ? 100 : -50) }
            : stock,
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
      state.phase === "live" ? "Live" : "Loading stocks…",
    ),
    updates: Store.selector(Schema.Finite, (state: State) => state.updates),
    visible: Store.selector(Schema.Array(Stock), (state: State) => shown(state)),
    count: Store.selector(Schema.Finite, (state: State) => shown(state).length),
    none: Store.selector(Schema.String, (state: State) =>
      state.stocks.length > 0 && shown(state).length === 0 ? "No stocks match" : "",
    ),
  },
}) {}

export const loadsAndFeeds = Store.after(
  StockStore.actions.opened,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const server = yield* Server
    const listed = yield* server.getStocks

    yield* send(StockStore.actions.loaded, listed)
    yield* Stream.runForEach(server.updates, (tick) => send(StockStore.actions.priceChanged, tick))
  }),
)
