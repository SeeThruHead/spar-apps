import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Line, Order, totalOf } from "./domain.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  lines: Schema.Array(Line),
  email: Schema.String,
  phase: Schema.Literals(["idle", "placing"]),
  message: Schema.String,
  placed: Schema.NullOr(Schema.Int),
  orders: Schema.Array(Order),
})

type State = typeof State.Type

const initialState: State = {
  lines: [
    { name: "Notebook", price: 12, quantity: 1 },
    { name: "Pen", price: 3, quantity: 2 },
  ],
  email: "",
  phase: "idle",
  message: "",
  placed: null,
  orders: [],
}

const attempted = (state: State): State => {
  if (!state.email.includes("@")) return { ...state, message: "Email must contain @" }
  if (state.lines.length === 0) return { ...state, message: "Your cart is empty" }
  return { ...state, phase: "placing", message: "", placed: null }
}

const orderState = (state: State): string => {
  if (state.phase === "placing") return "Placing order"
  if (state.placed === null) return ""
  return `Order ${state.placed} placed`
}

export class CheckoutStore extends Store.Tag<CheckoutStore>()("checkout/CheckoutStore", {
  state: State,
  initialState,
  actions: {
    quantityChanged: Store.action(
      Schema.Struct({ name: Schema.String, by: Schema.Int }),
      (state: State, { name, by }): State => ({
        ...state,
        lines: state.lines
          .map((line) => (line.name === name ? { ...line, quantity: line.quantity + by } : line))
          .filter((line) => line.quantity > 0),
      }),
    ),
    emailChanged: Store.action(
      Schema.String,
      (state: State, email: string): State => ({ ...state, email }),
    ),
    orderRequested: Store.action(
      Schema.Void,
      (state: State): State => attempted(state),
      (state) => (state.phase === "placing" ? "An order is already being placed" : null),
    ),
    orderPlaced: Store.action(
      Schema.Struct({ number: Schema.Int, orders: Schema.Array(Order) }),
      (state: State, { number, orders }): State => ({
        ...state,
        lines: [],
        phase: "idle",
        placed: number,
        orders,
      }),
      (state) => (state.phase === "idle" ? "No order is being placed" : null),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${totalOf(state.lines)}`),
    email: Store.selector(Schema.String, (state: State) => state.email),
    busy: Store.selector(Schema.Boolean, (state: State) => state.phase === "placing"),
    message: Store.selector(Schema.String, (state: State) => state.message),
    hasMessage: Store.selector(Schema.Boolean, (state: State) => state.message !== ""),
    orderState: Store.selector(Schema.String, orderState),
    received: Store.selector(Schema.String, (state: State) => String(state.orders.length)),
    orders: Store.selector(Schema.Array(Order), (state: State) => state.orders),
  },
}) {}

export const placeAfterRequest = Store.after(
  CheckoutStore.actions.orderRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    if (!state.email.includes("@") || state.lines.length === 0) return

    const server = yield* Server
    const answer = yield* server.placeOrder({ lines: state.lines, total: totalOf(state.lines) })
    const orders = yield* server.orders

    yield* send(CheckoutStore.actions.orderPlaced, { number: answer.number, orders })
  }),
)
