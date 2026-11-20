import { Effect, Option, Schema } from "effect"
import { Query, Store } from "spar"
import { Line, OrderSummary, ServerUnreachable, initialLines, totalOf } from "./domain.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  lines: Schema.Array(Line),
  phase: Schema.Literals(["idle", "placing", "placed"]),
  number: Schema.Int,
})

type State = typeof State.Type

const initialState: State = { lines: initialLines, phase: "idle", number: 0 }

type Request = { readonly email: string }

const statusOf = (state: State): string =>
  state.phase === "placing"
    ? "Placing order"
    : state.phase === "placed"
      ? `Order ${state.number} placed`
      : ""

const refusal = (state: State, payload: Request): string | null =>
  state.phase === "placing"
    ? "An order is already being placed"
    : !payload.email.includes("@")
      ? "Email must contain @"
      : state.lines.length === 0
        ? "Your cart is empty"
        : null

export class CartStore extends Store.Tag<CartStore>()("checkout/Cart", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      lines: state.lines.map((line) =>
        line.name === name ? { ...line, quantity: line.quantity + 1 } : line,
      ),
    })),
    removed: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      lines: state.lines
        .map((line) => (line.name === name ? { ...line, quantity: line.quantity - 1 } : line))
        .filter((line) => line.quantity > 0),
    })),
    orderRequested: Store.action(
      Schema.Struct({ email: Schema.String }),
      (state: State, _payload: Request): State => ({ ...state, phase: "placing" }),
      refusal,
    ),
    orderPlaced: Store.action(
      Schema.Struct({ number: Schema.Int }),
      (state: State, { number }: { readonly number: number }): State => ({
        ...state,
        lines: [],
        phase: "placed",
        number,
      }),
      (state: State) => (state.phase === "placing" ? null : "No order is being placed"),
    ),
  },
  selectors: {
    lines: Store.selector(Schema.Array(Line), (state: State) => state.lines),
    total: Store.selector(Schema.String, (state: State) => `$${totalOf(state.lines)}`),
    status: Store.selector(Schema.String, statusOf),
    placing: Store.selector(Schema.Boolean, (state: State) => state.phase === "placing"),
  },
}) {}

export class OrdersQuery extends Query.Tag<OrdersQuery>()("checkout/Orders", {
  input: Schema.Void,
  success: Schema.Array(OrderSummary),
  failure: ServerUnreachable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.orders),
  staleAfter: "30 seconds",
}) {}

export const placesOrder = Store.after(
  CartStore.actions.orderRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const answer = yield* server.placeOrder({ lines: state.lines, total: totalOf(state.lines) })

    yield* send(CartStore.actions.orderPlaced, { number: answer.number })
  }),
)

export const told = (refused: Option.Option<Store.Refusal>): string =>
  Option.match(refused, { onNone: () => "", onSome: (refusal) => refusal.reason })
