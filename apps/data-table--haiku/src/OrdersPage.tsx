import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import {
  Events,
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withProps,
  withQuery,
} from "spar"
import { PAGE_SIZE } from "./server/orders.ts"
import { OrdersQuery, OrdersSearch, addressOf, filtersOf, ordersRoute, rawOf } from "./Orders.ts"
import type { Loaded, Order } from "./Orders.ts"

type Row = {
  readonly id: number
  readonly customer: string
  readonly status: string
  readonly total: string
}

const nothing: Loaded = { rows: [], total: 0, page: 1 }

function loadedOf<E>(result: AsyncResult.AsyncResult<Loaded, E>): Loaded {
  return Option.getOrElse(AsyncResult.value(result), () => nothing)
}

const rowOf = (order: Order): Row => ({
  id: order.id,
  customer: order.customer,
  status: order.status,
  total: `$${order.total}`,
})

const pagesOf = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE))

const withControls = (props: { readonly params: Reactive.Reactive<typeof OrdersSearch.Type> }) =>
  Effect.gen(function* () {
    const now = filtersOf(yield* props.params.get)
    const text = yield* UiState.make("text", Schema.String, now.text)
    const status = yield* UiState.make("status", Schema.String, now.status)
    const sort = yield* UiState.make("sort", Schema.String, now.sort)

    return { text, status, sort }
  })

export const OrdersPage = compose(
  withProps({ params: Props.Reactive(OrdersSearch) }),
  withEffectProps(withControls),
  withEffect((props) =>
    Events.onWindow("popstate", () =>
      Effect.sync(() => {
        const now = filtersOf(rawOf(new URLSearchParams(window.location.search)))

        return [
          UiState.set(props.text, now.text),
          UiState.set(props.status, now.status),
          UiState.set(props.sort, now.sort),
        ]
      }),
    ),
  ),
  withEffectProps((props) =>
    Effect.gen(function* () {
      const router = yield* Router.Router

      return {
        onText: (typed: string) =>
          Effect.gen(function* () {
            const now = filtersOf(yield* props.params.get)

            return [
              UiState.set(props.text, typed),
              router.go(ordersRoute, addressOf({ ...now, text: typed, page: 1 })),
            ]
          }),
        onStatus: (value: string) =>
          Effect.gen(function* () {
            const now = filtersOf(yield* props.params.get)

            return [
              UiState.set(props.status, value),
              router.go(ordersRoute, addressOf({ ...now, status: value, page: 1 })),
            ]
          }),
        onSort: (value: string) =>
          Effect.gen(function* () {
            const now = filtersOf(yield* props.params.get)

            return [
              UiState.set(props.sort, value),
              router.go(ordersRoute, addressOf({ ...now, sort: value, page: 1 })),
            ]
          }),
        onPrevious: Effect.gen(function* () {
          const now = filtersOf(yield* props.params.get)

          return router.go(ordersRoute, addressOf({ ...now, page: now.page - 1 }))
        }),
        onNext: Effect.gen(function* () {
          const now = filtersOf(yield* props.params.get)

          return router.go(ordersRoute, addressOf({ ...now, page: now.page + 1 }))
        }),
      }
    }),
  ),
  withHandlers((props) => ({
    input: Reactive.map(props.params, (now) => filtersOf(now)),
  })),
  withQuery("orders", OrdersQuery, (props) => props.input),
  withHandlers((props) => ({
    rows: Reactive.map(props.orders.result, (result) => loadedOf(result).rows.map(rowOf)),
    busy: Reactive.map(props.orders.result, (result) => result.waiting),
    count: Reactive.map(props.orders.result, (result) => `${loadedOf(result).total} orders`),
    page: Reactive.map(props.orders.result, (result) => {
      const loaded = loadedOf(result)

      return `Page ${loaded.page} of ${pagesOf(loaded.total)}`
    }),
    atFirst: Reactive.map(props.orders.result, (result) => loadedOf(result).page <= 1),
    atLast: Reactive.map(props.orders.result, (result) => {
      const loaded = loadedOf(result)

      return loaded.page >= pagesOf(loaded.total)
    }),
    empty: Reactive.map(
      props.orders.result,
      (result) => AsyncResult.isSuccess(result) && loadedOf(result).rows.length === 0,
    ),
  })),
)((props) => (
  <section class="orders">
    <h1>Orders</h1>
    <p>
      <input
        type="search"
        aria-label="Filter by customer"
        value={props.text}
        onInput={(event) => props.onText(event.currentTarget.value)}
      />{" "}
      <select
        aria-label="Status"
        value={props.status}
        onChange={(event) => props.onStatus(event.currentTarget.value)}
      >
        <option value="all">All</option>
        <option value="paid">Paid</option>
        <option value="pending">Pending</option>
        <option value="refunded">Refunded</option>
      </select>{" "}
      <select
        aria-label="Sort by"
        value={props.sort}
        onChange={(event) => props.onSort(event.currentTarget.value)}
      >
        <option value="id">Order number</option>
        <option value="total">Total</option>
      </select>
    </p>
    <p role="status" aria-label="Result count">
      {props.count}
    </p>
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
        <For each={props.rows} by={(row) => row.id}>
          {(row) => (
            <tr>
              <td>{Reactive.map(row, (now) => String(now.id))}</td>
              <td>{Reactive.map(row, (now) => now.customer)}</td>
              <td>{Reactive.map(row, (now) => now.status)}</td>
              <td>{Reactive.map(row, (now) => now.total)}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <Show when={props.empty}>
      <p>No orders match</p>
    </Show>
    <nav aria-label="Pages">
      <button type="button" disabled={props.atFirst} onClick={props.onPrevious}>
        Previous page
      </button>{" "}
      <button type="button" disabled={props.atLast} onClick={props.onNext}>
        Next page
      </button>{" "}
      <span role="status" aria-label="Current page">
        {props.page}
      </span>
    </nav>
  </section>
))
