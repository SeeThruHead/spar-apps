import { Effect, Schema } from "effect"
import { For, Props, Reactive, Router, Show, UiState, View, compose, withProps } from "spar"
import { pageSize } from "./api.ts"
import type { OrdersResult } from "./api.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrdersParams, inputOf, ordersRoute } from "./routes.ts"
import type { Params } from "./routes.ts"

type Change = {
  readonly text?: string
  readonly status?: string
  readonly sort?: string
  readonly page?: string
}

const pageCount = (loaded: OrdersResult | null): number =>
  loaded === null ? 1 : Math.max(1, Math.ceil(loaded.total / pageSize))

const withOrders = Effect.fnUntraced(function* (props: {
  readonly params: Reactive.Reactive<Params>
}) {
  const router = yield* Router.Router
  const initial = yield* props.params.get
  const orders = yield* OrdersQuery.ask(Reactive.map(props.params, inputOf))
  const draft = yield* UiState.make("text", Schema.String, inputOf(initial).text)
  const pager = yield* Reactive.zip(
    Reactive.map(props.params, (now) => inputOf(now).page),
    orders.latest,
  )

  const navigate = (change: Change, replace: boolean) =>
    Effect.gen(function* () {
      const now = yield* props.params.get
      const next = { ...now, ...change }
      return yield* (replace ? router.replace(ordersRoute, next) : router.go(ordersRoute, next))
    })

  const shift = (delta: number) =>
    Effect.flatMap(props.params.get, (now) =>
      navigate({ page: String(Math.max(1, inputOf(now).page + delta)) }, false),
    )

  return {
    draft,
    status: Reactive.map(props.params, (now) => inputOf(now).status),
    sort: Reactive.map(props.params, (now) => inputOf(now).sort),
    rows: Reactive.map(orders.latest, (loaded) => loaded?.rows ?? []),
    count: Reactive.map(orders.latest, (loaded) =>
      loaded === null ? "" : `${loaded.total} orders`,
    ),
    empty: Reactive.map(orders.latest, (loaded) => loaded !== null && loaded.total === 0),
    busy: Reactive.map(orders.loading, (now) => (now ? "true" : "false")),
    pageText: Reactive.map(pager, ([page, loaded]) => `Page ${page} of ${pageCount(loaded)}`),
    prevDisabled: Reactive.map(pager, ([page]) => page <= 1),
    nextDisabled: Reactive.map(pager, ([page, loaded]) => page >= pageCount(loaded)),
    onText: (typed: string) => [
      UiState.set(draft, typed),
      navigate({ text: typed, page: "1" }, true),
    ],
    onStatus: (value: string) => navigate({ status: value, page: "1" }, false),
    onSort: (value: string) => navigate({ sort: value, page: "1" }, false),
    onPrev: shift(-1),
    onNext: shift(1),
  }
})

export const OrdersPage = compose(
  withProps({ params: Props.Reactive(OrdersParams) }),
  withOrders,
)((props) => (
  <div class="orders">
    <h1>Orders</h1>
    <div class="controls">
      <input
        type="search"
        aria-label="Filter by customer"
        value={props.draft}
        onInput={(event) => props.onText(event.currentTarget.value)}
      />
      <select
        aria-label="Status"
        value={props.status}
        onChange={(event) => props.onStatus(event.currentTarget.value)}
      >
        <option value="all">All</option>
        <option value="paid">Paid</option>
        <option value="pending">Pending</option>
        <option value="refunded">Refunded</option>
      </select>
      <select
        aria-label="Sort by"
        value={props.sort}
        onChange={(event) => props.onSort(event.currentTarget.value)}
      >
        <option value="id">Order number</option>
        <option value="total">Total</option>
      </select>
    </div>
    <table aria-label="Orders" aria-busy={props.busy}>
      <thead>
        <tr>
          <th scope="col">Order</th>
          <th scope="col">Customer</th>
          <th scope="col">Status</th>
          <th scope="col">Total</th>
        </tr>
      </thead>
      <tbody>
        <For each={props.rows} by={(row) => String(row.id)}>
          {(row) => (
            <tr>
              <td>{Reactive.map(row, (now) => String(now.id))}</td>
              <td>{Reactive.map(row, (now) => now.customer)}</td>
              <td>{Reactive.map(row, (now) => now.status)}</td>
              <td>{Reactive.map(row, (now) => `$${now.total}`)}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <Show when={props.empty}>
      <p>No orders match</p>
    </Show>
    <p role="status" aria-label="Result count">
      {props.count}
    </p>
    <nav aria-label="Pages">
      <button type="button" disabled={props.prevDisabled} onClick={props.onPrev}>
        Previous page
      </button>{" "}
      <button type="button" disabled={props.nextDisabled} onClick={props.onNext}>
        Next page
      </button>{" "}
      <span role="status" aria-label="Current page">
        {props.pageText}
      </span>
    </nav>
  </div>
))

const Missing = View.make("Missing", {}, () => <p>Nothing is shown at this address.</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(ordersRoute, OrdersPage)],
      otherwise: Missing,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <div class="app">{props.page}</div>)
