import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import type { Order } from "./domain.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrderRowView, ServerOrdersView } from "./ServerOrdersView.tsx"

export const ServerOrders = View.connect(
  Effect.fnUntraced(function* () {
    const orders = yield* OrdersQuery.ask()

    return {
      count: Reactive.map(orders.value, (loaded) => String((loaded ?? []).length)),
      rows: yield* pipe(
        Reactive.map(orders.value, (loaded) => loaded ?? []),
        Reactive.mapBy(
          (order: Order) => String(order.number),
          OrderRowView,
          (order) => ({
            text: Reactive.map(order, (now) => `Order ${now.number}, $${now.total}`),
          }),
        ),
      ),
    }
  }),
)(ServerOrdersView)
