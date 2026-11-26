import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Line, startingLines, totalOf } from "./domain.ts"
import { OrderServer } from "./server/OrderServer.ts"
import { ServerOrdersQuery } from "./ServerOrders.ts"

const State = Schema.Struct({
  lines: Schema.Array(Line),
  placed: Schema.NullOr(Schema.Int),
})

type State = typeof State.Type

const initialState: State = { lines: startingLines, placed: null }

const bumped = (line: Line, by: number): ReadonlyArray<Line> =>
  line.quantity + by > 0 ? [{ ...line, quantity: line.quantity + by }] : []

const changed = (state: State, id: string, by: number): State => ({
  ...state,
  lines: state.lines.flatMap((line) => (line.id === id ? bumped(line, by) : [line])),
})

export class CartStore extends Store.Tag<CartStore>()("checkout/CartStore", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Schema.String, (state: State, id: string): State => changed(state, id, 1)),
    removed: Store.action(Schema.String, (state: State, id: string): State =>
      changed(state, id, -1),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.Finite, (state: State) => totalOf(state.lines)),
    empty: Store.selector(Schema.Boolean, (state: State) => state.lines.length === 0),
    placed: Store.selector(Schema.NullOr(Schema.Int), (state: State) => state.placed),
  },
  tasks: {
    placeOrder: Store.task(Schema.Void, {
      result: Schema.Struct({ number: Schema.Int }),
      run: (_: void, state: State) =>
        Effect.flatMap(Effect.service(OrderServer), (server) =>
          server.placeOrder({ lines: state.lines, total: totalOf(state.lines) }),
        ).pipe(Effect.tap(() => ServerOrdersQuery.invalidate)),
      finish: (_state: State, placed: { readonly number: number }): State => ({
        lines: [],
        placed: placed.number,
      }),
      mode: "switch",
      refuses: ["added", "removed", "placeOrder"],
    }),
  },
}) {}
