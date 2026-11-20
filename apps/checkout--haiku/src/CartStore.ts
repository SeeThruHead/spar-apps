import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Line } from "./model.ts"
import { Server } from "./server/Server.ts"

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

const totalOf = (lines: ReadonlyArray<Line>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

const addOne = (lines: ReadonlyArray<Line>, name: string): ReadonlyArray<Line> =>
  lines.map((line) => (line.name === name ? { ...line, quantity: line.quantity + 1 } : line))

const removeOne = (lines: ReadonlyArray<Line>, name: string): ReadonlyArray<Line> =>
  lines.flatMap((line): ReadonlyArray<Line> => {
    if (line.name !== name) return [line]
    if (line.quantity <= 1) return []
    return [{ ...line, quantity: line.quantity - 1 }]
  })

const placeRefusal = (state: State, payload: { readonly email: string }): string | null => {
  if (state.lines.length === 0) return "Your cart is empty"
  if (state.phase === "placing") return "An order is already being placed"
  if (!payload.email.includes("@")) return "Email must contain @"
  return null
}

const orderStateOf = (state: State): string => {
  if (state.phase === "placing") return "Placing order"
  if (state.placed === null) return ""
  return `Order ${state.placed} placed`
}

export class CartStore extends Store.Tag<CartStore>()("checkout/Cart", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      lines: addOne(state.lines, name),
    })),
    removed: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      lines: removeOne(state.lines, name),
    })),
    placeClicked: Store.action(
      Schema.Struct({ email: Schema.String }),
      (state: State): State => ({ ...state, phase: "placing" }),
      placeRefusal,
    ),
    placed: Store.action(
      Schema.Int,
      (_state: State, number: number): State => ({ lines: [], phase: "idle", placed: number }),
      (state) => (state.phase === "placing" ? null : "No order is being placed"),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${totalOf(state.lines)}`),
    placing: Store.selector(Schema.Boolean, (state: State) => state.phase === "placing"),
    orderState: Store.selector(Schema.String, orderStateOf),
  },
}) {}

export const placeOrder = Store.after(
  CartStore.actions.placeClicked,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const order = yield* server.placeOrder({ lines: state.lines, total: totalOf(state.lines) })

    yield* send(CartStore.actions.placed, order.number)
  }),
)
