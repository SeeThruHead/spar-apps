import { Effect, Schema, Stream } from "effect"
import { Store } from "spar"
import { Following, ORDER_ID, OrderServer, Stage } from "./server/OrderServer.ts"

const Entry = Schema.Struct({ n: Schema.Int, text: Schema.String })

export type Entry = typeof Entry.Type

const State = Schema.Struct({
  status: Schema.Literals(["Loading", "Placed", "Packed", "Shipped", "Delivered", "Cancelled"]),
  cancelling: Schema.Boolean,
  activity: Schema.Array(Entry),
})

type State = typeof State.Type

const initialState: State = { status: "Loading", cancelling: false, activity: [] }

const appended = (activity: ReadonlyArray<Entry>, text: string): ReadonlyArray<Entry> => [
  ...activity,
  { n: activity.length + 1, text },
]

const cancelRefusal = (state: State): string | null => {
  if (state.status === "Loading") return "The order has not loaded yet"
  if (state.cancelling) return "A cancel is already waiting for the server"
  if (state.status === "Cancelled") return "The order is already cancelled"

  return null
}

const statusRefusal = (state: State): string | null =>
  state.status === "Cancelled" ? "The order is already cancelled" : null

export class OrderStore extends Store.Tag<OrderStore>()("order/OrderStore", {
  state: State,
  initialState,
  actions: {
    orderLoaded: Store.action(Stage, (state: State, stage: Stage): State => ({
      ...state,
      status: stage,
      activity: appended(state.activity, `Status: ${stage}`),
    })),
    statusReceived: Store.action(
      Following,
      (state: State, stage: Following): State => ({
        ...state,
        status: stage,
        activity: appended(state.activity, `Status: ${stage}`),
      }),
      statusRefusal,
    ),
    cancelRequested: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        cancelling: true,
        activity: appended(state.activity, "Cancel requested"),
      }),
      cancelRefusal,
    ),
    cancelled: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        status: "Cancelled",
        cancelling: false,
        activity: appended(state.activity, "Status: Cancelled"),
      }),
    ),
  },
  selectors: {
    status: Store.selector(Schema.String, (state: State) => state.status),
    cancelDisabled: Store.selector(
      Schema.Boolean,
      (state: State) =>
        state.status === "Loading" || state.cancelling || state.status === "Cancelled",
    ),
    activity: Store.selector(Schema.Array(Entry), (state: State) => state.activity),
  },
}) {}

export const followStatus = Store.after(
  OrderStore.actions.orderLoaded,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const server = yield* OrderServer

    yield* Stream.runForEach(server.statusEvents, (stage) =>
      send(OrderStore.actions.statusReceived, stage),
    )
  }),
)

export const cancelOnServer = Store.after(
  OrderStore.actions.cancelRequested,
  Effect.fnUntraced(function* (_payload, _state: State, send) {
    const server = yield* OrderServer
    const reply = yield* server.cancelOrder(ORDER_ID)

    if (reply.ok) yield* send(OrderStore.actions.cancelled, undefined)
  }),
)
