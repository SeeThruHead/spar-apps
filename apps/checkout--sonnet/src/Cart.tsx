import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Form,
  Props,
  Reactive,
  Show,
  compose,
  withHandlers,
  withProps,
  withStore,
} from "spar"
import { TextField } from "@spar/ui"
import { CartStore } from "./CartStore.ts"
import { ServerOrdersQuery } from "./ServerOrders.ts"

const CheckoutForm = Schema.Struct({
  email: Schema.String.check(Schema.makeFilter((email) => email.includes("@") || "Email must contain @")),
})

const withCheckout = (props: { readonly onCheckout: Effect.Effect<void> }) =>
  Effect.map(Form.make(CheckoutForm, { email: "" }), (form) => ({
    field: form.field("email"),
    onSubmit: form.submit(() => props.onCheckout),
  }))

const withOrders = Effect.fnUntraced(function* () {
  const orders = yield* ServerOrdersQuery.ask()

  return {
    received: Reactive.map(orders.value, (all) => all?.length ?? 0),
    orders: Reactive.map(orders.value, (all) => all ?? []),
  }
})

const CartLineRow = compose(
  withProps({ name: Schema.String, quantity: Props.Reactive(Schema.Finite) }),
  withStore(CartStore, (store) => ({ add: store.commands.added, remove: store.commands.removed })),
  withHandlers((props) => ({
    onAdd: props.add({ name: props.name }),
    onRemove: props.remove({ name: props.name }),
  })),
)((props) => (
  <li>
    <span>{props.name}</span>{" "}
    <output aria-label={`${props.name} quantity`}>{props.quantity}</output>{" "}
    <button type="button" aria-label={`Add one ${props.name}`} onClick={props.onAdd}>
      +
    </button>{" "}
    <button type="button" aria-label={`Remove one ${props.name}`} onClick={props.onRemove}>
      -
    </button>
  </li>
))

export const Page = compose(
  withStore(CartStore, (store) => ({
    lines: store.select.lines,
    total: store.select.total,
    orderState: store.select.orderState,
    placing: store.select.placing,
    problem: store.select.problem,
    hasProblem: store.select.hasProblem,
    onCheckout: store.commands.checkoutClicked(),
  })),
  withCheckout,
  withOrders,
)((props) => (
  <main>
    <h1>Your cart</h1>
    <ul aria-label="Cart">
      <For each={props.lines} by={(line) => line.name}>
        {(line, key) => (
          <CartLineRow name={key} quantity={Reactive.map(line, (now) => now.quantity)} />
        )}
      </For>
    </ul>
    <p>
      Total <output aria-label="Total">{props.total}</output>
    </p>
    <form aria-label="Checkout" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField id="email" label="Email" hint="Where to send the receipt" type="text" field={props.field} />
      <button type="submit" disabled={props.placing}>
        Place order
      </button>
      <Show when={props.hasProblem}>
        <p role="alert">{props.problem}</p>
      </Show>
    </form>
    <p>
      <output aria-label="Order state">{props.orderState}</output>
    </p>
    <section aria-label="Server orders">
      <h2>Server orders</h2>
      <p>
        Orders received <output aria-label="Orders received">{props.received}</output>
      </p>
      <ul>
        <For each={props.orders} by={(order) => String(order.number)}>
          {(order) => <li>{Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`)}</li>}
        </For>
      </ul>
    </section>
  </main>
))
