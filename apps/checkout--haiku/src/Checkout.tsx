import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { TextField } from "@spar/ui"
import { Events, For, Form, Reactive, Show, UiState, compose, withHandlers, withQuery, withStore } from "spar"
import { CartStore } from "./CartStore.ts"
import { type Order } from "./domain.ts"
import { ServerOrdersQuery } from "./ServerOrders.ts"

const Contact = Schema.Struct({
  email: Schema.String.check(
    Schema.makeFilter((email) => email.includes("@") || "Email must contain @"),
  ),
})

const orderStateOf = (placing: boolean, placed: number | null): string => {
  if (placing) return "Placing order"
  if (placed === null) return ""
  return `Order ${placed} placed`
}

const withOrderForm = Effect.fnUntraced(function* () {
  const store = yield* CartStore
  const form = yield* Form.make(Contact, { email: "" })
  const notice = yield* UiState.make("notice", Schema.String, "")

  return {
    email: form.field("email"),
    notice,
    onSubmit: form.submitThen(
      () =>
        Effect.gen(function* () {
          const empty = yield* store.select.empty.get

          if (empty) {
            yield* UiState.set(notice, "Your cart is empty")
            return
          }

          yield* UiState.set(notice, "")
          yield* store.tasks.placeOrder()
        }),
      Effect.void,
    ),
  }
})

const withOrderState = Effect.fnUntraced(function* () {
  const store = yield* CartStore
  const both = yield* Reactive.zip(store.running.placeOrder, store.select.placed)

  return {
    orderState: Reactive.map(both, ([placing, placed]) => orderStateOf(placing, placed)),
  }
})

export const Checkout = compose(
  withStore(CartStore, (store) => ({
    lines: store.select.lines,
    total: Reactive.map(store.select.total, (sum) => `$${sum}`),
    placing: store.running.placeOrder,
    onAdd: (id: string) => store.commands.added(id),
    onRemove: (id: string) => store.commands.removed(id),
  })),
  withQuery("orders", ServerOrdersQuery, () => undefined),
  withHandlers((props) => ({
    serverOrders: Reactive.map(props.orders.result, (result) =>
      Option.getOrElse(AsyncResult.value(result), (): ReadonlyArray<Order> => []),
    ),
  })),
  withHandlers((props) => ({
    received: Reactive.map(props.serverOrders, (all) => String(all.length)),
  })),
  withOrderForm,
  withOrderState,
)((props) => (
  <main>
    <h1>Your cart</h1>
    <ul aria-label="Cart">
      <For each={props.lines} by={(line) => line.id}>
        {(line, id) => (
          <li>
            <span>{Reactive.map(line, (now) => now.name)}</span>{" "}
            <output aria-label={Reactive.map(line, (now) => `${now.name} quantity`)}>
              {Reactive.map(line, (now) => String(now.quantity))}
            </output>{" "}
            <button type="button" onClick={props.onAdd(id)}>
              {Reactive.map(line, (now) => `Add one ${now.name}`)}
            </button>{" "}
            <button type="button" onClick={props.onRemove(id)}>
              {Reactive.map(line, (now) => `Remove one ${now.name}`)}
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
        id="checkout-email"
        label="Email"
        hint="Where the receipt goes"
        type="text"
        field={props.email}
      />
      <button type="submit" disabled={props.placing}>
        Place order
      </button>
    </form>
    <Show when={Reactive.map(props.notice, (text) => text !== "")}>
      <p role="alert">{props.notice}</p>
    </Show>
    <p>
      <output aria-label="Order state">{props.orderState}</output>
    </p>
    <section aria-label="Server orders">
      <h2>Server orders</h2>
      <p>
        Orders received <output aria-label="Orders received">{props.received}</output>
      </p>
      <ul>
        <For each={props.serverOrders} by={(order) => String(order.number)}>
          {(order) => (
            <li>{Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`)}</li>
          )}
        </For>
      </ul>
    </section>
  </main>
))
