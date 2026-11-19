import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Line, totalOf } from "./domain.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  lines: Schema.Array(Line),
  phase: Schema.Literals(["idle", "placing", "placed"]),
  number: Schema.Int,
  error: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  lines: [
    { name: "Notebook", price: 12, quantity: 1 },
    { name: "Pen", price: 3, quantity: 2 },
  ],
  phase: "idle",
  number: 0,
  error: "",
}

const problemOf = (state: State, email: string): string | null =>
  state.lines.length === 0 ? "Your cart is empty" : email.includes("@") ? null : "Email must contain @"

const orderStateOf = (state: State): string =>
  ({
    idle: "",
    placing: "Placing order",
    placed: `Order ${state.number} placed`,
  })[state.phase]

export class CartStore extends Store.Tag<CartStore>()("checkout/Cart", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Schema.Struct({ name: Schema.String }), (state: State, { name }): State => ({
      ...state,
      lines: state.lines.map((line) =>
        line.name === name ? { ...line, quantity: line.quantity + 1 } : line,
      ),
    })),
    removed: Store.action(
      Schema.Struct({ name: Schema.String }),
      (state: State, { name }): State => ({
        ...state,
        lines: state.lines
          .map((line) => (line.name === name ? { ...line, quantity: line.quantity - 1 } : line))
          .filter((line) => line.quantity > 0),
      }),
    ),
    orderRequested: Store.action(
      Schema.Struct({ email: Schema.String }),
      (state: State, { email }): State =>
        problemOf(state, email) === null
          ? { ...state, phase: "placing", error: "" }
          : { ...state, error: problemOf(state, email) ?? "" },
    ),
    orderPlaced: Store.action(
      Schema.Struct({ number: Schema.Int }),
      (state: State, { number }): State => ({ ...state, lines: [], phase: "placed", number, error: "" }),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${totalOf(state.lines)}`),
    busy: Store.selector(Schema.Boolean, (state: State) => state.phase === "placing"),
    orderState: Store.selector(Schema.String, orderStateOf),
    error: Store.selector(Schema.String, (state: State) => state.error),
    noError: Store.selector(Schema.Boolean, (state: State) => state.error === ""),
  },
}) {}

export const placesOrder = Store.after(
  CartStore.actions.orderRequested,
  Effect.fnUntraced(function* ({ email }, state: State, send) {
    const server = yield* Server

    if (problemOf(state, email) !== null) return

    const placed = yield* server.placeOrder({ lines: state.lines, total: totalOf(state.lines) })

    yield* send(CartStore.actions.orderPlaced, { number: placed.number })
  }),
)
