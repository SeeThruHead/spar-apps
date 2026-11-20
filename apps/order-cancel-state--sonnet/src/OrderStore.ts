import { Effect, Option, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

const Status = Schema.Literals(["Loading", "Placed", "Packed", "Shipped", "Delivered", "Cancelled"])

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

const State = Schema.Struct({
  status: Status,
  phase: Schema.Literals(["initial", "loading", "open", "cancelling", "cancelled"]),
  activity: Schema.Array(Entry),
})

type State = typeof State.Type

const initialState: State = { status: "Loading", phase: "initial", activity: [] }

const noted = (state: State, text: string): State["activity"] => [
  ...state.activity,
  { id: state.activity.length, text },
]

const unless =
  (phase: State["phase"], reason: string) =>
  (state: State): string | null =>
    state.phase === phase ? null : reason

export class OrderStore extends Store.Tag<OrderStore>()("order/OrderStore", {
  state: State,
  initialState,
  actions: {
    opened: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "loading" }),
      unless("initial", "The order was already opened"),
    ),
    orderLoaded: Store.action(
      Status,
      (state: State, status: typeof Status.Type): State => ({
        ...state,
        status,
        phase: "open",
        activity: noted(state, `Status: ${status}`),
      }),
      unless("loading", "The order is not loading"),
    ),
    statusReceived: Store.action(
      Status,
      (state: State, status: typeof Status.Type): State => ({
        ...state,
        status,
        activity: noted(state, `Status: ${status}`),
      }),
      unless("open", "Status events are not followed now"),
    ),
    cancelRequested: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        phase: "cancelling",
        activity: noted(state, "Cancel requested"),
      }),
      unless("open", "The order cannot be cancelled now"),
    ),
    cancelled: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        status: "Cancelled",
        phase: "cancelled",
        activity: noted(state, "Status: Cancelled"),
      }),
      unless("cancelling", "No cancel is waiting"),
    ),
  },
  selectors: {
    statusText: Store.selector(Schema.String, (state: State) =>
      state.status === "Loading" ? "Loading…" : state.status,
    ),
    cancelDisabled: Store.selector(Schema.Boolean, (state: State) => state.phase !== "open"),
    activity: Store.selector(Schema.Array(Entry), (state: State) => state.activity),
  },
}) {}

export const follow = Store.after(
  OrderStore.actions.opened,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const server = yield* Effect.service(Server)
    const order = yield* server.getOrder

    yield* send(OrderStore.actions.orderLoaded, order.status)

    const next = (): Effect.Effect<void> =>
      Effect.flatMap(
        server.nextEvent,
        Option.match({
          onNone: () => Effect.void,
          onSome: (status) =>
            Effect.andThen(send(OrderStore.actions.statusReceived, status), next()),
        }),
      )

    yield* next()
  }),
)

export const cancel = Store.after(
  OrderStore.actions.cancelRequested,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const server = yield* Effect.service(Server)

    yield* server.cancelOrder(1042)
    yield* send(OrderStore.actions.cancelled, undefined)
  }),
)
