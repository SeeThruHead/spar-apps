import { Effect, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { pageCount, type Order, type OrdersInput } from "./domain.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrderRowView, OrdersView } from "./OrdersView.tsx"
import { OrdersParams, ordersRoute, sortOf, statusOf, toParams, toQuery } from "./routes.ts"

export const OrdersPage = View.taking(
  { params: Props.Reactive(OrdersParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const query = Effect.map(params.get, toQuery)
    const input = Reactive.map(params, toQuery)
    const orders = yield* OrdersQuery.ask(input)
    const shown = yield* Reactive.zip(input, orders.latest)

    const moveTo = (change: (now: OrdersInput) => OrdersInput) =>
      Effect.flatMap(query, (now) => router.go(ordersRoute, toParams(change(now))))

    return {
      text: Reactive.map(input, (now) => now.text),
      status: Reactive.map(input, (now) => now.status),
      sort: Reactive.map(input, (now) => now.sort),
      onText: (text: string) =>
        Effect.flatMap(query, (now) =>
          router.replace(ordersRoute, toParams({ ...now, text, page: 1 })),
        ),
      onStatus: (raw: string) => moveTo((now) => ({ ...now, status: statusOf(raw), page: 1 })),
      onSort: (raw: string) => moveTo((now) => ({ ...now, sort: sortOf(raw), page: 1 })),
      rows: yield* pipe(
        Reactive.map(orders.latest, (loaded) => loaded?.rows ?? []),
        Reactive.mapBy((order: Order) => String(order.id), OrderRowView, (order) => ({
          id: Reactive.map(order, (now) => String(now.id)),
          customer: Reactive.map(order, (now) => now.customer),
          status: Reactive.map(order, (now) => now.status),
          total: Reactive.map(order, (now) => `$${now.total}`),
        })),
      ),
      busy: Reactive.map(orders.loading, (loading) => (loading ? "true" : "false")),
      count: Reactive.map(orders.latest, (loaded) => `${loaded?.total ?? 0} orders`),
      empty: Reactive.map(orders.value, (found) =>
        found !== null && found.total === 0 ? "No orders match" : "",
      ),
      pageLabel: Reactive.map(
        shown,
        ([now, loaded]) => `Page ${now.page} of ${pageCount(loaded?.total ?? 0)}`,
      ),
      previousDisabled: Reactive.map(input, (now) => now.page <= 1),
      nextDisabled: Reactive.map(
        shown,
        ([now, loaded]) => loaded === null || now.page >= pageCount(loaded.total),
      ),
      onPrevious: moveTo((now) => ({ ...now, page: Math.max(1, now.page - 1) })),
      onNext: moveTo((now) => ({ ...now, page: now.page + 1 })),
    }
  }),
)(OrdersView)
