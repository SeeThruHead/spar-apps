import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Line } from "./domain.ts"
import { OrdersQuery } from "./Orders.ts"
import { CheckoutServer } from "./server/Server.ts"

const State = Schema.Struct({
  lines: Schema.Array(Line),
  phase: Schema.Literals(["idle", "placing"]),
  placed: Schema.NullOr(Schema.Int),
})

type State = typeof State.Type

const initialState: State = {
  lines: [
    { name: "Notebook", price: 12, quantity: 1 },
    { name: "Pen", price: 3, quantity: 2 },
  ],
  phase: "idle",
  placed: null,
}

const changed = (lines: ReadonlyArray<Line>, name: string, by: number): ReadonlyArray<Line> =>
  lines
    .map((line) => (line.name === name ? { ...line, quantity: line.quantity + by } : line))
    .filter((line) => line.quantity > 0)

const totalOf = (lines: ReadonlyArray<Line>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

const placedText = (placed: number | null): string =>
  placed === null ? "" : `Order ${placed} placed`

const orderStateOf = (state: State): string =>
  state.phase === "placing" ? "Placing order" : placedText(state.placed)

export class CartStore extends Store.Tag<CartStore>()("checkout/CartStore", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      lines: changed(state.lines, name, 1),
    })),
    removed: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      lines: changed(state.lines, name, -1),
    })),
    orderRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "placing" }),
      (state) => (state.lines.length === 0 ? "Your cart is empty" : null),
    ),
    placed: Store.action(
      Schema.Int,
      (state: State, number: number): State => ({
        ...state,
        lines: [],
        phase: "idle",
        placed: number,
      }),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${totalOf(state.lines)}`),
    placing: Store.selector(Schema.Boolean, (state: State) => state.phase === "placing"),
    orderState: Store.selector(Schema.String, orderStateOf),
  },
}) {}

export const placeOrder = Store.afterLeading(
  CartStore.actions.orderRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* CheckoutServer

    const placed = yield* Effect.orDie(
      server.placeOrder({ lines: state.lines, total: totalOf(state.lines) }),
    )

    yield* send(CartStore.actions.placed, placed.number)
  }),
)

export const CartStoreLive = CartStore.layer([
  placeOrder,
  OrdersQuery.invalidatedBy(CartStore.actions.placed),
])
