import { Effect, Option, Schema } from "effect"
import { Events, For, Form, Reactive, Show, compose, withHandlers, withQuery, withStore } from "spar"
import type { Store } from "spar"
import { TextField } from "@spar/ui"
import { CartStore } from "./CartStore.ts"
import { OrdersQuery } from "./Orders.ts"

const told = (refused: Option.Option<Store.Refusal>): string =>
  Option.match(refused, { onNone: () => "", onSome: (refusal) => refusal.reason })

const Checkout = Schema.Struct({
  email: Schema.String.check(
    Schema.makeFilter((email) => email.includes("@") || "Email must contain @"),
  ),
})

const withCart = compose(
  withStore(CartStore, (store) => ({
    lines: store.select.lines,
    total: store.select.total,
    orderState: store.select.orderState,
    placing: store.select.placing,
    refused: Reactive.map(store.refused, told),
    hasRefusal: Reactive.map(store.refused, (refused) => Option.isSome(refused)),
    onAdd: (name: string) => store.commands.added(name),
    onRemove: (name: string) => store.commands.removed(name),
    onOrder: store.commands.orderRequested(),
  })),
  withQuery("orders", OrdersQuery, () => undefined),
  withHandlers((props) => ({
    count: Reactive.map(props.orders.value, (loaded) => String(loaded?.length ?? 0)),
    rows: Reactive.map(props.orders.value, (loaded) => loaded ?? []),
  })),
)

const withCheckout = (props: { readonly onOrder: Effect.Effect<void> }) =>
  Effect.map(Form.make(Checkout, { email: "" }), (form) => ({
    email: form.field("email"),
    onSubmit: form.submit(() => props.onOrder),
  }))

export const Root = compose(
  withCart,
  withCheckout,
)((props) => (
  <main>
    <h1>Your cart</h1>
    <ul aria-label="Cart">
      <For each={props.lines} by={(line) => line.name}>
        {(line, name) => (
          <li>
            {name}{" "}
            <output aria-label={`${name} quantity`}>
              {Reactive.map(line, (now) => String(now.quantity))}
            </output>{" "}
            <button type="button" onClick={props.onAdd(name)}>
              {`Add one ${name}`}
            </button>{" "}
            <button type="button" onClick={props.onRemove(name)}>
              {`Remove one ${name}`}
            </button>
          </li>
        )}
      </For>
    </ul>
    <p>
      Total <output aria-label="Total">{props.total}</output>
    </p>
    <form aria-label="Checkout" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id="email"
        label="Email"
        hint="Where the order confirmation goes"
        type="text"
        field={props.email}
      />
      <button type="submit" disabled={props.placing}>
        Place order
      </button>
      <Show when={props.hasRefusal}>
        <p role="alert" aria-label={props.refused}>
          {props.refused}
        </p>
      </Show>
    </form>
    <p>
      <output aria-label="Order state">{props.orderState}</output>
    </p>
    <section aria-label="Server orders">
      <p>
        <output aria-label="Orders received">{props.count}</output>
      </p>
      <ul>
        <For each={props.rows} by={(order) => String(order.number)}>
          {(order) => <li>{Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`)}</li>}
        </For>
      </ul>
    </section>
  </main>
))
