import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withProps,
  withQuery,
} from "spar"
import { controlsOf, pageCount } from "./Orders.ts"
import type { OrdersInput, SearchParams } from "./Orders.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrdersSearch, ordersRoute } from "./routes.ts"

const searchOf = (search: string): SearchParams => {
  const found = new URLSearchParams(search)
  return {
    text: found.get("text") ?? undefined,
    status: found.get("status") ?? undefined,
    sort: found.get("sort") ?? undefined,
    page: found.get("page") ?? undefined,
  }
}

export const OrdersScreen = compose(
  withProps({ params: Props.Reactive(OrdersSearch) }),
  withQuery("orders", OrdersQuery, (props) => Reactive.map(props.params, controlsOf)),
  (props) =>
    Effect.gen(function* () {
      const router = yield* Router.Router
      const start = controlsOf(yield* props.params.get)
      const text = yield* UiState.make("text", Schema.String, start.text)
      const status = yield* UiState.make("status", Schema.String, start.status)
      const sort = yield* UiState.make("sort", Schema.String, start.sort)
      const drafts = Effect.all({ text: text.get, status: status.get, sort: sort.get })

      const visit = (next: OrdersInput) =>
        router.go(ordersRoute, {
          text: next.text,
          status: next.status,
          sort: next.sort,
          page: String(next.page),
        })

      const settle = Effect.gen(function* () {
        const now = yield* drafts
        yield* visit(controlsOf({ ...now, page: "1" }))
      })

      const pageAt = (delta: number) =>
        Effect.gen(function* () {
          const current = controlsOf(yield* props.params.get)
          yield* visit({ ...current, page: current.page + delta })
        })

      const syncFromUrl = Effect.gen(function* () {
        const next = controlsOf(searchOf(window.location.search))
        yield* UiState.set(text, next.text)
        yield* UiState.set(status, next.status)
        yield* UiState.set(sort, next.sort)
      })

      yield* Events.onWindow("popstate", syncFromUrl)

      return {
        text,
        status,
        sort,
        syncFromUrl,
        onText: (value: string) =>
          Effect.gen(function* () {
            yield* UiState.set(text, value)
            yield* settle
          }),
        onStatus: (value: string) =>
          Effect.gen(function* () {
            yield* UiState.set(status, value)
            yield* settle
          }),
        onSort: (value: string) =>
          Effect.gen(function* () {
            yield* UiState.set(sort, value)
            yield* settle
          }),
        onPrevious: () => pageAt(-1),
        onNext: () => pageAt(1),
      }
    }),
  (props) =>
    Effect.gen(function* () {
      const page = Reactive.map(props.params, (search) => controlsOf(search).page)
      const pager = yield* Reactive.zip(page, props.orders.latest)
      return {
        rows: Reactive.map(props.orders.latest, (now) => now?.rows ?? []),
        count: Reactive.map(props.orders.latest, (now) => now?.total ?? 0),
        empty: Reactive.map(props.orders.latest, (now) => now !== null && now.rows.length === 0),
        page,
        pages: Reactive.map(pager, ([, now]) => pageCount(now?.total ?? 0)),
        atFirst: Reactive.map(page, (current) => current <= 1),
        atLast: Reactive.map(pager, ([current, now]) => current >= pageCount(now?.total ?? 0)),
      }
    }),
)((props) => (
  <main class="orders">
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
    <output role="status" aria-label="Result count">
      {props.count} orders
    </output>
    <table aria-label="Orders" aria-busy={props.orders.loading}>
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
              <td>{Reactive.map(row, (now) => now.id)}</td>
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
    <nav aria-label="Pages">
      <button type="button" disabled={props.atFirst} onClick={props.onPrevious}>
        Previous page
      </button>
      <button type="button" disabled={props.atLast} onClick={props.onNext}>
        Next page
      </button>
      <output role="status" aria-label="Current page">
        Page {props.page} of {props.pages}
      </output>
    </nav>
  </main>
))
