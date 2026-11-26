import { Effect } from "effect"
import { AsyncResult } from "effect/reactivity"
import { For, Reactive, compose } from "spar"
import { type Placed } from "./api.ts"
import { OrdersQuery } from "./Orders.ts"

const none: ReadonlyArray<Placed> = []

export const ServerOrders = compose(
  Effect.fnUntraced(function* () {
    const orders = yield* OrdersQuery.ask()

    return {
      received: Reactive.map(orders.result, (result) =>
        AsyncResult.match(result, {
          onInitial: () => "0",
          onFailure: () => "0",
          onSuccess: ({ value }) => String(value.length),
        }),
      ),
      list: Reactive.map(orders.result, (result) =>
        AsyncResult.match(result, {
          onInitial: (): ReadonlyArray<Placed> => none,
          onFailure: (): ReadonlyArray<Placed> => none,
          onSuccess: ({ value }) => value,
        }),
      ),
    }
  }),
)((props) => (
  <section aria-label="Server orders">
    <h2>Server orders</h2>
    <p>
      Orders received <output aria-label="Orders received">{props.received}</output>
    </p>
    <ul>
      <For each={props.list} by={(order) => String(order.number)}>
        {(order) => <li>{Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`)}</li>}
      </For>
    </ul>
  </section>
))
