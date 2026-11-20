import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { OrderLineView, OrdersView } from "./OrdersView.tsx"
import { OrdersQuery } from "./OrdersQuery.ts"
import { Order } from "./server/Server.ts"

export const Orders = View.connect(
  Effect.fnUntraced(function* () {
    const orders = yield* OrdersQuery.ask()
    const shown = Reactive.map(orders.value, (all) => all ?? [])

    return {
      count: Reactive.map(shown, (all) => String(all.length)),
      orders: yield* pipe(
        shown,
        Reactive.mapBy(
          (order: Order) => String(order.number),
          OrderLineView,
          (order) => ({
            text: Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`),
          }),
        ),
      ),
    }
  }),
)(OrdersView)
