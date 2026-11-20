import { Effect, Option, Schema } from "effect"
import {
  Events,
  For,
  Form,
  Reactive,
  Show,
  compose,
  withHandlers,
  withQuery,
  withStore,
} from "spar"
import { TextField } from "@spar/ui"
import { CartStore, OrdersQuery, told } from "./CartStore.ts"

const Checkout = Schema.Struct({ email: Schema.String })

const withCheckout = Effect.fnUntraced(function* () {
  const store = yield* CartStore
  const form = yield* Form.make(Checkout, { email: "" })

  return {
    field: form.field("email"),
    onSubmit: form.submit(({ email }) => store.commands.orderRequested({ email })),
  }
})

export const Cart = compose(
  withStore(CartStore, (store) => ({
    lines: store.select.lines,
    total: store.select.total,
    status: store.select.status,
    placing: store.select.placing,
    problem: Reactive.map(store.refused, told),
    hasProblem: Reactive.map(store.refused, (refused) => Option.isSome(refused)),
    onAdd: (name: string) => store.commands.added(name),
    onRemove: (name: string) => store.commands.removed(name),
  })),
  withCheckout,
  withQuery("orders", OrdersQuery, () => undefined),
  withHandlers((props) => ({
    rows: Reactive.map(props.orders.value, (loaded) => loaded ?? []),
    received: Reactive.map(props.orders.value, (loaded) => String(loaded?.length ?? 0)),
  })),
)((props) => (
  <main>
    <h1>Your cart</h1>
    <ul aria-label="Cart">
      <For each={props.lines} by={(line) => line.name}>
        {(line, name) => (
          <li>
            <span>{name}</span>{" "}
            <output aria-label={`${name} quantity`}>
              {Reactive.map(line, (now) => String(now.quantity))}
            </output>{" "}
            <button type="button" aria-label={`Add one ${name}`} onClick={props.onAdd(name)}>
              +
            </button>{" "}
            <button type="button" aria-label={`Remove one ${name}`} onClick={props.onRemove(name)}>
              -
            </button>
          </li>
        )}
      </For>
    </ul>
    <p>
      Total: <output aria-label="Total">{props.total}</output>
    </p>
    <form aria-label="Checkout" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id="checkout-email"
        label="Email"
        hint="Where the receipt goes"
        type="text"
        field={props.field}
      />
      <button type="submit" disabled={props.placing}>
        Place order
      </button>
      <Show when={props.hasProblem}>
        <p role="alert">{props.problem}</p>
      </Show>
    </form>
    <p>
      <output aria-label="Order state">{props.status}</output>
    </p>
    <section aria-label="Server orders">
      <h2>Server orders</h2>
      <p>
        Received: <output aria-label="Orders received">{props.received}</output>
      </p>
      <ul>
        <For each={props.rows} by={(order) => String(order.number)}>
          {(order) => (
            <li>{Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`)}</li>
          )}
        </For>
      </ul>
    </section>
  </main>
))
