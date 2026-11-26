import { Effect, Schema } from "effect"
import {
  Events,
  Form,
  Reactive,
  Show,
  UiState,
  compose,
  withEffectProps,
  withStore,
  withUiState,
} from "spar"
import { TextField } from "@spar/ui"
import { CartStore } from "./CartStore.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrderServer } from "./server/OrderServer.ts"

export const CheckoutDraft = Schema.Struct({
  email: Schema.String.check(
    Schema.makeFilter((email) => email.includes("@") || "Email must contain @"),
  ),
})

const orderText = (busy: boolean, last: number | null): string => {
  if (busy) {
    return "Placing order"
  }
  if (last === null) {
    return ""
  }
  return `Order ${last} placed`
}

export const Checkout = compose(
  withStore(CartStore, (store) => ({
    lines: store.select.lines,
    total: store.select.total,
    lastOrder: store.select.lastOrder,
  })),
  withUiState("notice", Schema.String, ""),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* CartStore
      const server = yield* OrderServer
      const form = yield* Form.make(CheckoutDraft, { email: "" })
      const queries = yield* Effect.context<OrdersQuery>()

      const placeOrder = Effect.gen(function* () {
        const lines = yield* props.lines.get

        if (lines.length === 0) {
          yield* UiState.set(props.notice, "Your cart is empty")
          return
        }

        yield* UiState.set(props.notice, "")
        const total = yield* props.total.get
        const placed = yield* server.placeOrder({ lines, total })

        yield* store.commands.placed({ number: placed.number })
        yield* Effect.provideContext(OrdersQuery.invalidate, queries)
      })

      const orderState = yield* Reactive.zip(form.submitting, props.lastOrder)

      return {
        field: form.field("email"),
        busy: form.submitting,
        onSubmit: form.submitThen(() => placeOrder, Effect.void),
        orderState: Reactive.map(orderState, ([busy, last]) => orderText(busy, last)),
      }
    }),
  ),
)((props) => (
  <div>
    <form aria-label="Checkout" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id="checkout-email"
        label="Email"
        hint="Your receipt goes here"
        type="text"
        field={props.field}
      />
      <Show when={Reactive.map(props.notice, (now) => now !== "")}>
        <p role="alert">{props.notice}</p>
      </Show>
      <button type="submit" disabled={props.busy}>
        Place order
      </button>
    </form>
    <output aria-label="Order state">{props.orderState}</output>
  </div>
))
