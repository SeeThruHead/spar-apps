import { Effect, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Events, For, Props, Reactive, Router, Show, UiState, compose, withEffectProps, withProps, withQuery } from "spar"
import { OrdersQuery } from "./OrdersQuery.ts"
import { normalizeSort, normalizeStatus, pageCount } from "./orders.ts"
import type { Order } from "./orders.ts"
import { SearchParams, filtersOf, ordersRoute, pageOf, searchOf } from "./routes.ts"

type Change = {
  readonly text?: string
  readonly status?: string
  readonly sort?: string
  readonly page?: number
}

export const OrdersPage = compose(
  withProps({ params: Props.Reactive(SearchParams) }),
  withQuery("orders", OrdersQuery, (props) => Reactive.map(props.params, filtersOf)),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const router = yield* Router.Router
      const now = yield* props.params.get
      const text = yield* UiState.make("text", Schema.String, now.text ?? "")
      const status = yield* UiState.make("status", Schema.String, normalizeStatus(now.status))
      const sort = yield* UiState.make("sort", Schema.String, normalizeSort(now.sort))

      const navigate = (change: Change) =>
        Effect.gen(function* () {
          const current = yield* props.params.get

          yield* router.go(ordersRoute, searchOf({ ...filtersOf(current), ...change }))
        })

      const shift = (by: number) =>
        Effect.gen(function* () {
          const current = yield* props.params.get

          yield* navigate({ page: Math.max(1, pageOf(current.page) + by) })
        })

      yield* Events.onWindow(
        "popstate",
        Effect.sync(() => {
          const address = new URLSearchParams(window.location.search)

          return [
            UiState.set(text, address.get("text") ?? ""),
            UiState.set(status, normalizeStatus(address.get("status"))),
            UiState.set(sort, normalizeSort(address.get("sort"))),
          ]
        }),
      )

      const total = Reactive.map(props.orders.result, (result): number | null =>
        AsyncResult.match(result, {
          onInitial: () => null,
          onFailure: () => null,
          onSuccess: ({ value }) => value.total,
        }),
      )
      const rows = Reactive.map(
        props.orders.result,
        (result): ReadonlyArray<Order> =>
          AsyncResult.match(result, {
            onInitial: () => [],
            onFailure: () => [],
            onSuccess: ({ value }) => value.rows,
          }),
      )
      const countText = Reactive.map(props.orders.result, (result) =>
        AsyncResult.match(result, {
          onInitial: () => "Loading orders",
          onFailure: () => "The orders could not be loaded",
          onSuccess: ({ value }) => `${value.total} orders`,
        }),
      )
      const noMatch = Reactive.map(props.orders.result, (result) =>
        AsyncResult.match(result, {
          onInitial: () => false,
          onFailure: () => false,
          onSuccess: ({ value }) => value.total === 0,
        }),
      )
      const busy = Reactive.map(props.orders.result, (result) => result.waiting)
      const both = yield* Reactive.zip(props.params, total)
      const pageText = Reactive.map(
        both,
        ([now, count]) => `Page ${pageOf(now.page)} of ${pageCount(count ?? 0)}`,
      )
      const previousDisabled = Reactive.map(props.params, (now) => pageOf(now.page) <= 1)
      const nextDisabled = Reactive.map(
        both,
        ([now, count]) => pageOf(now.page) >= pageCount(count ?? 0),
      )

      return {
        text,
        status,
        sort,
        rows,
        busy,
        noMatch,
        countText,
        pageText,
        previousDisabled,
        nextDisabled,
        onText: (typed: string) => [UiState.set(text, typed), navigate({ text: typed, page: 1 })],
        onStatus: (value: string) => [
          UiState.set(status, value),
          navigate({ status: value, page: 1 }),
        ],
        onSort: (value: string) => [UiState.set(sort, value), navigate({ sort: value, page: 1 })],
        onPrevious: shift(-1),
        onNext: shift(1),
      }
    }),
  ),
)((props) => (
  <section class="orders">
    <h1>Orders</h1>
    <div class="filters">
      <input
        type="search"
        aria-label="Filter by customer"
        value={props.text}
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
    <output aria-label="Result count">{props.countText}</output>
    <table aria-label="Orders" aria-busy={props.busy}>
      <thead>
        <tr>
          <th>Order</th>
          <th>Customer</th>
          <th>Status</th>
          <th>Total</th>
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
    <Show when={props.noMatch}>
      <p>No orders match</p>
    </Show>
    <nav aria-label="Pages">
      <button type="button" disabled={props.previousDisabled} onClick={props.onPrevious}>
        Previous page
      </button>
      <button type="button" disabled={props.nextDisabled} onClick={props.onNext}>
        Next page
      </button>
      <output aria-label="Current page">{props.pageText}</output>
    </nav>
  </section>
))
