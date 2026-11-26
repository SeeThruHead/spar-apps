import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withEffectProps,
  withHandlers,
  withProps,
  withQuery,
} from "spar"
import { type Order, pagesFor } from "./orders.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { type Orders, Search, inputOf, ordersOf, ordersRoute, searchOf } from "./routes.ts"

const noRows: ReadonlyArray<Order> = []

function pagesIn<A extends { readonly total: number }, E>(
  result: AsyncResult.AsyncResult<A, E>,
): number {
  return Option.getOrElse(
    Option.map(AsyncResult.value(result), (loaded) => pagesFor(loaded.total)),
    () => 1,
  )
}

const withControls = Effect.fnUntraced(function* (props: {
  readonly params: Reactive.Reactive<Search>
}) {
  const router = yield* Effect.service(Router.Router)
  const start = ordersOf(yield* props.params.get)
  const text = yield* UiState.make("text", Schema.String, start.text)
  const status = yield* UiState.make("status", Schema.String, start.status)
  const sort = yield* UiState.make("sort", Schema.String, start.sort)

  const navigate = (change: (now: Orders) => Orders) =>
    Effect.gen(function* () {
      const now = ordersOf(yield* props.params.get)
      return router.go(ordersRoute, searchOf(change(now)))
    })

  return {
    text,
    status,
    sort,
    onText: (typed: string) =>
      Effect.gen(function* () {
        yield* UiState.set(text, typed)
        return yield* navigate((now) => ({ ...now, text: typed, page: 1 }))
      }),
    onStatus: (picked: string) =>
      Effect.gen(function* () {
        yield* UiState.set(status, picked)
        return yield* navigate((now) => ({ ...now, status: picked, page: 1 }))
      }),
    onSort: (picked: string) =>
      Effect.gen(function* () {
        yield* UiState.set(sort, picked)
        return yield* navigate((now) => ({ ...now, sort: picked, page: 1 }))
      }),
    onPrevious: navigate((now) => ({ ...now, page: Math.max(1, now.page - 1) })),
    onNext: navigate((now) => ({ ...now, page: now.page + 1 })),
  }
})

export const OrdersPage = compose(
  withProps({ params: Props.Reactive(Search) }),
  withQuery("orders", OrdersQuery, (props) =>
    Reactive.map(props.params, (now) => inputOf(ordersOf(now))),
  ),
  withControls,
  withHandlers((props) => ({
    rows: Reactive.map(props.orders.result, (result) =>
      Option.getOrElse(Option.map(AsyncResult.value(result), (page) => page.rows), () => noRows),
    ),
    count: Reactive.map(props.orders.result, (result) =>
      Option.getOrElse(
        Option.map(AsyncResult.value(result), (page) => `${page.total} orders`),
        () => "",
      ),
    ),
    none: Reactive.map(props.orders.result, (result) =>
      Option.getOrElse(
        Option.map(AsyncResult.value(result), (page) => page.total === 0),
        () => false,
      ),
    ),
    busy: Reactive.map(props.orders.result, (result) => (result.waiting ? "true" : "false")),
  })),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const page = Reactive.map(props.params, (now) => ordersOf(now))
      const both = yield* Reactive.zip(props.orders.result, page)

      return {
        pageLabel: Reactive.map(both, ([result, now]) => `Page ${now.page} of ${pagesIn(result)}`),
        firstPage: Reactive.map(page, (now) => now.page <= 1),
        lastPage: Reactive.map(both, ([result, now]) => now.page >= pagesIn(result)),
      }
    }),
  ),
)((props) => (
  <section class="orders">
    <h1>Orders</h1>
    <div class="controls">
      <input
        type="search"
        role="searchbox"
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
    <p>
      <output aria-label="Result count">{props.count}</output>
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
    <Show when={props.none}>
      <p>No orders match</p>
    </Show>
    <nav aria-label="Pages">
      <button type="button" disabled={props.firstPage} onClick={props.onPrevious}>
        Previous page
      </button>{" "}
      <button type="button" disabled={props.lastPage} onClick={props.onNext}>
        Next page
      </button>{" "}
      <output aria-label="Current page">{props.pageLabel}</output>
    </nav>
  </section>
))
