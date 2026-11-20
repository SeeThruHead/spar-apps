import { Effect, Option, Schema } from "effect"
import { Form, For, Reactive, compose, withHandlers, withQuery, withStore } from "spar"
import type { Store } from "spar"
import { CartStore } from "./CartStore.ts"
import { OrdersQuery } from "./OrdersQuery.ts"

const told = (refused: Option.Option<Store.Refusal>): string =>
  Option.match(refused, { onNone: () => "", onSome: (refusal) => refusal.reason })

const Email = Schema.Struct({ email: Schema.String })

const withCheckout = Effect.fnUntraced(function* () {
  const store = yield* CartStore
  const form = yield* Form.make(Email, { email: "" })

  return {
    email: form.field("email"),
    onPlace: form.submit(({ email }) => store.commands.placeClicked({ email })),
  }
})

export const Root = compose(
  withStore(CartStore, (store) => ({
    lines: store.select.lines,
    total: store.select.total,
    orderState: store.select.orderState,
    placing: store.select.placing,
    refused: Reactive.map(store.refused, told),
    onAdd: (name: string) => store.commands.added(name),
    onRemove: (name: string) => store.commands.removed(name),
  })),
  withCheckout,
  withQuery("orders", OrdersQuery, () => undefined),
  withHandlers((props) => ({
    rows: Reactive.map(props.orders.value, (loaded) => loaded ?? []),
    count: Reactive.map(props.orders.value, (loaded) => String(loaded?.length ?? 0)),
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
    <form aria-label="Checkout" onSubmit={props.onPlace}>
      <input type="text" aria-label="Email" {...Form.text(props.email)} />{" "}
      <button type="submit" disabled={props.placing}>
        Place order
      </button>
    </form>
    <p>
      <output aria-label="Order state">{props.orderState}</output>
    </p>
    <p role="alert">{props.refused}</p>
    <section aria-label="Server orders">
      <p>
        Orders received <output aria-label="Orders received">{props.count}</output>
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
