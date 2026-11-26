import { Effect } from "effect"
import { AsyncResult } from "effect/reactivity"
import { For, Reactive, compose } from "spar"
import type { Order } from "./Order.ts"
import { OrdersQuery } from "./OrdersQuery.ts"

export const ServerOrders = compose(
  Effect.fnUntraced(function* () {
    const orders = yield* OrdersQuery.ask()

    const held = Reactive.map(orders.result, (result) =>
      AsyncResult.match(result, {
        onInitial: (): ReadonlyArray<Order> => [],
        onFailure: (): ReadonlyArray<Order> => [],
        onSuccess: ({ value }): ReadonlyArray<Order> => value,
      }),
    )

    return {
      count: Reactive.map(held, (all) => String(all.length)),
      orders: held,
    }
  }),
)((props) => (
  <section aria-label="Server orders">
    <p>
      Orders received <output aria-label="Orders received">{props.count}</output>
    </p>
    <ul>
      <For each={props.orders} by={(order) => String(order.number)}>
        {(order) => <li>{Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`)}</li>}
      </For>
    </ul>
  </section>
))
