import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Stock, priceStep, stockNumberOf } from "./domain.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  stocks: Schema.Array(Stock),
  loaded: Schema.Boolean,
  updates: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { stocks: [], loaded: false, updates: 0 }

export class StockStore extends Store.Tag<StockStore>()("ticker/Stocks", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(Schema.Void, (state: State): State => state),
    loaded: Store.action(Schema.Array(Stock), (state: State, stocks: ReadonlyArray<Stock>): State => ({
      ...state,
      stocks,
      loaded: true,
    })),
    updated: Store.action(Schema.Int, (state: State, k: number): State => {
      const index = stockNumberOf(k) - 1
      const found = state.stocks[index]
      return found === undefined
        ? { ...state, updates: state.updates + 1 }
        : {
            ...state,
            stocks: Store.withRow(state.stocks, index, {
              ...found,
              price: found.price + priceStep(k),
            }),
            updates: state.updates + 1,
          }
    }),
  },
  selectors: {
    stocks: Store.selector(Schema.Array(Stock), (state: State) => state.stocks),
    loaded: Store.selector(Schema.Boolean, (state: State) => state.loaded),
    updates: Store.selector(Schema.Int, (state: State) => state.updates),
  },
}) {}

const feed = <E>(
  k: number,
  push: (k: number) => Effect.Effect<unknown, E>,
): Effect.Effect<void, E> =>
  Effect.sleep("200 millis").pipe(
    Effect.andThen(push(k)),
    Effect.andThen(Effect.suspend(() => feed(k + 1, push))),
  )

export const runFeed = Store.after(
  StockStore.actions.opened,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const server = yield* Server
    const stocks = yield* server.getStocks

    yield* send(StockStore.actions.loaded, stocks)
    yield* feed(1, (k) => send(StockStore.actions.updated, k))
  }),
)
