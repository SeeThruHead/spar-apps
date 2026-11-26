import { Effect, Schema } from "effect"
import { Events, Form, Reactive, Show, compose, withStore } from "spar"
import { TextField } from "@spar/ui"
import { CartStore } from "./CartStore.ts"
import { OrdersQuery } from "./Orders.ts"
import { Server } from "./server/Server.ts"

const EmailForm = Schema.Struct({
  email: Schema.String.check(
    Schema.makeFilter((email) => email.includes("@") || "Email must contain @"),
  ),
})

const orderStateOf = ([running, placed]: readonly [boolean, number | null]): string => {
  if (running) return "Placing order"
  if (placed === null) return ""
  return `Order ${placed} placed`
}

const withOrder = Effect.fnUntraced(function* () {
  const store = yield* CartStore
  const server = yield* Server
  const services = yield* Effect.context<OrdersQuery>()
  const form = yield* Form.make(EmailForm, { email: "" })
  const state = yield* Reactive.zip(store.select.placing, store.select.placed)

  const placeWhatIsIn = Effect.gen(function* () {
    const lines = yield* store.select.lines.get

    if (lines.length === 0) return yield* store.commands.emptyCartTried()

    const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)

    yield* store.commands.orderStarted()
    const receipt = yield* server.placeOrder({ lines, total })
    yield* Effect.provideContext(OrdersQuery.invalidate, services)
    yield* store.commands.orderPlaced(receipt.number)
  })

  return {
    field: form.field("email"),
    placing: store.select.placing,
    orderState: Reactive.map(state, orderStateOf),
    onSubmit: form.submitThen(() => placeWhatIsIn, Effect.void),
  }
})

export const Checkout = compose(
  withStore(CartStore, (store) => ({
    problem: store.select.problem,
    hasProblem: store.select.hasProblem,
  })),
  withOrder,
)((props) => (
  <form aria-label="Checkout" onSubmit={Events.prevent(props.onSubmit)}>
    <TextField
      id="checkout-email"
      label="Email"
      hint="Where the order is sent"
      type="text"
      field={props.field}
    />
    <p>
      <button type="submit" disabled={props.placing}>
        Place order
      </button>
    </p>
    <p>
      <output aria-label="Order state">{props.orderState}</output>
    </p>
    <Show when={props.hasProblem}>
      <p role="alert">{props.problem}</p>
    </Show>
  </form>
))
