import { Effect, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { addressOf, inputOf, lastPage, shownOf, sortOf, statusOf } from "./address.ts"
import type { Order } from "./orders.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrderRowView, OrdersPageView } from "./OrdersView.tsx"
import { OrdersParams, ordersRoute } from "./routes.ts"

export const OrdersPage = View.taking(
  { params: Props.Reactive(OrdersParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const shown = Reactive.map(params, shownOf)
    const orders = yield* OrdersQuery.ask(Reactive.map(shown, inputOf))
    const total = Reactive.map(orders.value, (found) => found?.total ?? 0)
    const pager = yield* Reactive.zip(
      Reactive.map(shown, (now) => now.page),
      Reactive.map(total, lastPage),
    )
    const rows = yield* pipe(
      Reactive.map(orders.value, (found) => found?.rows ?? []),
      Reactive.mapBy(
        (order: Order) => String(order.id),
        OrderRowView,
        (order, id) => ({
          id,
          customer: Reactive.map(order, (now) => now.customer),
          status: Reactive.map(order, (now) => now.status),
          total: Reactive.map(order, (now) => `$${now.total}`),
        }),
      ),
    )

    return {
      text: Reactive.map(shown, (now) => now.text),
      status: Reactive.map(shown, (now) => now.status),
      sort: Reactive.map(shown, (now) => now.sort),
      rows,
      busy: Reactive.map(orders.status, (status) =>
        status === "loaded" || status === "failed" ? "false" : "true",
      ),
      count: Reactive.map(total, (count) => `${count} orders`),
      noMatch: Reactive.map(orders.value, (found) =>
        found?.total === 0 ? "No orders match" : "",
      ),
      pageText: Reactive.map(pager, ([page, last]) => `Page ${page} of ${last}`),
      previousDisabled: Reactive.map(pager, ([page]) => page <= 1),
      nextDisabled: Reactive.map(pager, ([page, last]) => page >= last),
      onText: (text: string) =>
        Effect.flatMap(shown.get, (now) =>
          router.replace(ordersRoute, addressOf({ ...now, text, page: 1 })),
        ),
      onStatus: (value: string) =>
        Effect.flatMap(shown.get, (now) =>
          router.go(ordersRoute, addressOf({ ...now, status: statusOf(value), page: 1 })),
        ),
      onSort: (value: string) =>
        Effect.flatMap(shown.get, (now) =>
          router.go(ordersRoute, addressOf({ ...now, sort: sortOf(value), page: 1 })),
        ),
      onPrevious: Effect.flatMap(shown.get, (now) =>
        router.go(ordersRoute, addressOf({ ...now, page: Math.max(1, now.page - 1) })),
      ),
      onNext: Effect.flatMap(shown.get, (now) =>
        router.go(ordersRoute, addressOf({ ...now, page: now.page + 1 })),
      ),
    }
  }),
)(OrdersPageView)
