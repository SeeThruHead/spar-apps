import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Line, Server } from "./server/Server.ts"

const Item = Schema.Struct({ name: Schema.String })

const State = Schema.Struct({
  lines: Schema.Array(Line),
  phase: Schema.Literals(["idle", "placing"]),
  placed: Schema.NullOr(Schema.Finite),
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

export const totalOf = (lines: ReadonlyArray<Line>): number =>
  lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

const withOneLess = (lines: ReadonlyArray<Line>, name: string): ReadonlyArray<Line> =>
  lines.flatMap((line) =>
    line.name !== name ? [line] : line.quantity > 1 ? [{ ...line, quantity: line.quantity - 1 }] : [],
  )

const withOneMore = (lines: ReadonlyArray<Line>, name: string): ReadonlyArray<Line> =>
  lines.map((line) => (line.name === name ? { ...line, quantity: line.quantity + 1 } : line))

const whileOrdering = (state: State): string | null =>
  state.phase === "placing" ? "An order is being placed" : null

const refusedOrder = (state: State): string | null =>
  state.phase === "placing"
    ? "An order is already being placed"
    : state.lines.length === 0
      ? "Your cart is empty"
      : null

const orderStateOf = (state: State): string =>
  state.phase === "placing"
    ? "Placing order"
    : state.placed === null
      ? ""
      : `Order ${state.placed} placed`

export class CartStore extends Store.Tag<CartStore>()("checkout/Cart", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Item,
      (state: State, { name }: typeof Item.Type): State => ({
        ...state,
        lines: withOneMore(state.lines, name),
      }),
      whileOrdering,
    ),
    removed: Store.action(
      Item,
      (state: State, { name }: typeof Item.Type): State => ({
        ...state,
        lines: withOneLess(state.lines, name),
      }),
      whileOrdering,
    ),
    placeRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "placing" }),
      refusedOrder,
    ),
    orderPlaced: Store.action(
      Schema.Finite,
      (_state: State, number: number): State => ({ lines: [], phase: "idle", placed: number }),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${totalOf(state.lines)}`),
    placing: Store.selector(Schema.Boolean, (state: State) => state.phase === "placing"),
    orderState: Store.selector(Schema.String, orderStateOf),
  },
}) {}

export const placed = Store.after(
  CartStore.actions.placeRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server

    const order = yield* server.placeOrder({ lines: state.lines, total: totalOf(state.lines) })

    yield* send(CartStore.actions.orderPlaced, order.number)
  }),
)
