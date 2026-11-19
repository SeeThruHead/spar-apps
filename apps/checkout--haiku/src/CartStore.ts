import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Line } from "./Order.ts"
import { ShopServer } from "./server/Shop.ts"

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

const PlaceOrder = Schema.Struct({ email: Schema.String })

type PlaceOrder = typeof PlaceOrder.Type

const totalOf = (lines: ReadonlyArray<Line>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

const changeQuantity = (state: State, name: string, change: number): State => ({
  ...state,
  lines: state.lines
    .map((line): Line => (line.name === name ? { ...line, quantity: line.quantity + change } : line))
    .filter((line) => line.quantity > 0),
})

const whilePlacing = (state: State): string | null =>
  state.phase === "placing" ? "An order is being placed" : null

const placeRefusal = (state: State, order: PlaceOrder): string | null => {
  if (!order.email.includes("@")) return "Email must contain @"
  if (state.phase === "placing") return "An order is being placed"
  if (state.lines.length === 0) return "Your cart is empty"
  return null
}

const placedRefusal = (state: State): string | null =>
  state.phase === "placing" ? null : "No order is being placed"

const orderStateOf = (state: State): string => {
  if (state.phase === "placing") return "Placing order"
  if (state.placed === null) return ""
  return `Order ${state.placed} placed`
}

export class CartStore extends Store.Tag<CartStore>()("checkout/Cart", {
  state: State,
  initialState,
  actions: {
    lineAdded: Store.action(
      Schema.String,
      (state: State, name: string): State => changeQuantity(state, name, 1),
      whilePlacing,
    ),
    lineRemoved: Store.action(
      Schema.String,
      (state: State, name: string): State => changeQuantity(state, name, -1),
      whilePlacing,
    ),
    placeRequested: Store.action(
      PlaceOrder,
      (state: State): State => ({ ...state, phase: "placing" }),
      placeRefusal,
    ),
    placed: Store.action(
      Schema.Int,
      (_state: State, number: number): State => ({ lines: [], phase: "idle", placed: number }),
      placedRefusal,
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${totalOf(state.lines)}`),
    orderState: Store.selector(Schema.String, orderStateOf),
    placing: Store.selector(Schema.Boolean, (state: State) => state.phase === "placing"),
  },
}) {}

export const placeOrderAfter = Store.after(
  CartStore.actions.placeRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const shop = yield* ShopServer

    const order = yield* shop.placeOrder({ lines: state.lines, total: totalOf(state.lines) })

    yield* send(CartStore.actions.placed, order.number)
  }),
)
