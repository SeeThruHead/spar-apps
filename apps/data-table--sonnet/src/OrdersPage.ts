import { Effect, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import type { Order } from "./api.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { NoMatchView, OrderRowView, OrdersView } from "./OrdersView.tsx"
import { Params, inputOf, ordersRoute, pagesOf, paramsOf } from "./routes.ts"

const NoMatch = View.connect(() => Effect.succeed({}))(NoMatchView)

export const OrdersPage = View.taking(
  { params: Props.Reactive(Params) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const orders = yield* OrdersQuery.ask(Reactive.map(params, inputOf))
    const pair = yield* Reactive.zip(orders.value, orders.latest)
    const data = Reactive.map(pair, ([current, latest]) => current ?? latest)
    const both = yield* Reactive.zip(
      Reactive.map(params, inputOf),
      Reactive.map(data, (found) => found?.total ?? 0),
    )

    const navigate = (change: (now: ReturnType<typeof inputOf>) => ReturnType<typeof inputOf>) =>
      Effect.flatMap(params.get, (now) => router.go(ordersRoute, paramsOf(change(inputOf(now)))))

    const rows = yield* pipe(
      Reactive.map(data, (found) => found?.rows ?? []),
      Reactive.mapBy(
        (order: Order) => String(order.id),
        OrderRowView,
        (order) => ({
          id: Reactive.map(order, (now) => String(now.id)),
          customer: Reactive.map(order, (now) => now.customer),
          status: Reactive.map(order, (now) => now.status),
          total: Reactive.map(order, (now) => `$${now.total}`),
        }),
      ),
    )

    const noMatch = yield* pipe(
      Reactive.map(data, (found) => (found?.rows.length ?? 1) === 0),
      Reactive.when(NoMatch, {}),
    )

    return {
      text: Reactive.map(params, (now) => inputOf(now).text),
      status: Reactive.map(params, (now) => inputOf(now).status),
      sort: Reactive.map(params, (now) => inputOf(now).sort),
      busy: Reactive.map(orders.loading, (loading) => (loading ? "true" : "false")),
      rows,
      noMatch,
      count: Reactive.map(both, ([, total]) => `${total} orders`),
      pageLabel: Reactive.map(both, ([input, total]) => `Page ${input.page} of ${pagesOf(total)}`),
      previousDisabled: Reactive.map(both, ([input]) => input.page <= 1),
      nextDisabled: Reactive.map(both, ([input, total]) => input.page >= pagesOf(total)),
      onText: (value: string) => navigate((now) => ({ ...now, text: value, page: 1 })),
      onStatus: (value: string) =>
        navigate((now) => ({ ...now, status: inputOf({ status: value }).status, page: 1 })),
      onSort: (value: string) =>
        navigate((now) => ({ ...now, sort: inputOf({ sort: value }).sort, page: 1 })),
      onPrevious: navigate((now) => ({ ...now, page: Math.max(1, now.page - 1) })),
      onNext: navigate((now) => ({ ...now, page: now.page + 1 })),
    }
  }),
)(OrdersView)
