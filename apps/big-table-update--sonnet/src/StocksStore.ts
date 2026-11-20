import { Effect, Schema } from "effect"
import { Store } from "spar"
import { PriceUpdate, Stock } from "./Stock.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["idle", "loading", "live"]),
  stocks: Schema.Array(Stock),
  updates: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { phase: "idle", stocks: [], updates: 0 }

export class StocksStore extends Store.Tag<StocksStore>()("ticker/Stocks", {
  state: State,
  initialState,
  actions: {
    started: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "loading" }),
      (state) => (state.phase === "idle" ? null : "Already started"),
    ),
    loaded: Store.action(
      Schema.Array(Stock),
      (state: State, stocks): State => ({ ...state, phase: "live", stocks }),
      (state) => (state.phase === "loading" ? null : "Not loading"),
    ),
    updated: Store.action(
      PriceUpdate,
      (state: State, update): State => ({
        ...state,
        updates: state.updates + 1,
        stocks: state.stocks.map((stock, i) =>
          i === update.index ? { ...stock, price: update.price } : stock,
        ),
      }),
    ),
  },
  selectors: {
    stocks: Store.selector(Schema.Array(Stock), (state: State) => state.stocks),
    updates: Store.selector(Schema.Int, (state: State) => state.updates),
    status: Store.selector(Schema.String, (state: State) =>
      state.phase === "live" ? "Live" : "Loading stocks…",
    ),
    loaded: Store.selector(Schema.Boolean, (state: State) => state.phase === "live"),
  },
}) {}

export const feed = Store.after(
  StocksStore.actions.started,
  (_payload, _state: State, send) =>
    Effect.gen(function* () {
      const server = yield* Server
      const stocks = yield* server.getStocks

      yield* send(StocksStore.actions.loaded, stocks)

      return yield* Effect.forever(
        Effect.flatMap(server.nextUpdate, (update) => send(StocksStore.actions.updated, update)),
      )
    }),
)
