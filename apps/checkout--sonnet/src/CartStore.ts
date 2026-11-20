import { Effect, Schema } from "effect"
import { Store } from "spar"
import { CartLine } from "./api.ts"
import { ServerOrdersQuery } from "./ServerOrders.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  lines: Schema.Array(CartLine),
  phase: Schema.Literals(["idle", "placing", "placed"]),
  orderNumber: Schema.NullOr(Schema.Finite),
  problem: Schema.String,
})

type State = typeof State.Type

const initialState: State = {
  lines: [
    { name: "Notebook", price: 12, quantity: 1 },
    { name: "Pen", price: 3, quantity: 2 },
  ],
  phase: "idle",
  orderNumber: null,
  problem: "",
}

const totalOf = (lines: ReadonlyArray<CartLine>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

const orderStateOf = (state: State): string =>
  state.phase === "placing"
    ? "Placing order"
    : state.phase === "placed"
      ? `Order ${state.orderNumber} placed`
      : ""

export class CartStore extends Store.Tag<CartStore>()("checkout/CartStore", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Schema.Struct({ name: Schema.String }),
      (state: State, { name }): State => ({
        ...state,
        problem: "",
        lines: state.lines.map((line) =>
          line.name === name ? { ...line, quantity: line.quantity + 1 } : line,
        ),
      }),
    ),
    removed: Store.action(
      Schema.Struct({ name: Schema.String }),
      (state: State, { name }): State => ({
        ...state,
        lines: state.lines
          .map((line) => (line.name === name ? { ...line, quantity: line.quantity - 1 } : line))
          .filter((line) => line.quantity > 0),
      }),
    ),
    checkoutClicked: Store.action(
      Schema.Void,
      (state: State): State =>
        state.lines.length === 0
          ? { ...state, problem: "Your cart is empty" }
          : { ...state, phase: "placing", problem: "", orderNumber: null },
      (state) => (state.phase === "placing" ? "An order is already being placed" : null),
    ),
    orderPlaced: Store.action(
      Schema.Struct({ number: Schema.Finite }),
      (state: State, { number }): State => ({
        ...state,
        lines: [],
        phase: "placed",
        orderNumber: number,
      }),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(CartLine), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${totalOf(state.lines)}`),
    orderState: Store.selector(Schema.String, orderStateOf),
    placing: Store.selector(Schema.Boolean, (state: State) => state.phase === "placing"),
    problem: Store.selector(Schema.String, (state: State) => state.problem),
    hasProblem: Store.selector(Schema.Boolean, (state: State) => state.problem !== ""),
  },
}) {}

export const CartStoreLive = CartStore.layer([
  Store.afterLeading(
    CartStore.actions.checkoutClicked,
    Effect.fnUntraced(function* (_payload, state: State, send) {
      if (state.lines.length === 0) return

      const server = yield* Server
      const placed = yield* server.placeOrder({ lines: state.lines, total: totalOf(state.lines) })

      yield* send(CartStore.actions.orderPlaced, { number: placed.number })
    }),
  ),
  ServerOrdersQuery.invalidatedBy(CartStore.actions.orderPlaced),
])
