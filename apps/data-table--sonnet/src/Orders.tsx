import { Effect, Schema } from "effect"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withHandlers,
  withProps,
  withQuery,
  withStore,
} from "spar"
import { OrdersQuery } from "./OrdersQuery.ts"
import { pageSize } from "./api.ts"
import type { OrdersPage } from "./api.ts"
import { Params, inputOf, ordersRoute, paramsFor } from "./routes.ts"

const pagesOf = (loaded: OrdersPage | null): number =>
  Math.max(1, Math.ceil((loaded?.total ?? 0) / pageSize))

const withDraft = (props: { readonly params: Reactive.Reactive<Params> }) =>
  Effect.gen(function* () {
    const current = yield* props.params.get
    const text = yield* UiState.make("text", Schema.String, inputOf(current).text)

    return { text }
  })

export const OrdersPageView = compose(
  withProps({ params: Props.Reactive(Params) }),
  withStore(Router.Router, (router) => ({
    navigate: (next: Params) => router.go(ordersRoute, next),
  })),
  withQuery("orders", OrdersQuery, (props) => Reactive.map(props.params, inputOf)),
  withDraft,
  withHandlers((props) => {
    const change = (patch: Parameters<typeof paramsFor>[1]) =>
      Effect.flatMap(props.params.get, (current) =>
        props.navigate(paramsFor(current, { page: 1, ...patch })),
      )
    const step = (delta: number) =>
      Effect.flatMap(props.params.get, (current) =>
        props.navigate(paramsFor(current, { page: Math.max(1, inputOf(current).page + delta) })),
      )

    return {
      rows: Reactive.map(props.orders.latest, (loaded) => loaded?.rows ?? []),
      busy: Reactive.map(props.orders.status, (status) => status !== "loaded"),
      empty: Reactive.map(
        props.orders.value,
        (loaded) => loaded !== null && loaded.rows.length === 0,
      ),
      count: Reactive.map(props.orders.latest, (loaded) => `${loaded?.total ?? 0} orders`),
      pageLabel: Reactive.map(
        props.orders.latest,
        (loaded) => `Page ${loaded?.page ?? 1} of ${pagesOf(loaded)}`,
      ),
      atFirst: Reactive.map(props.orders.latest, (loaded) => (loaded?.page ?? 1) <= 1),
      atLast: Reactive.map(
        props.orders.latest,
        (loaded) => (loaded?.page ?? 1) >= pagesOf(loaded),
      ),
      isStatus: (name: string) =>
        Reactive.map(props.params, (now) => inputOf(now).status === name),
      isSort: (name: string) => Reactive.map(props.params, (now) => inputOf(now).sort === name),
      onText: (typed: string) => [UiState.set(props.text, typed), change({ text: typed })],
      onStatus: (status: string) => change({ status }),
      onSort: (sort: string) => change({ sort }),
      onPrev: step(-1),
      onNext: step(1),
    }
  }),
)((props) => (
  <main class="orders">
    <h1>Orders</h1>
    <div class="controls">
      <input
        type="search"
        aria-label="Filter by customer"
        value={props.text}
        onInput={(event) => props.onText(event.currentTarget.value)}
      />
      <select aria-label="Status" onChange={(event) => props.onStatus(event.currentTarget.value)}>
        <option value="all" selected={props.isStatus("all")}>
          All
        </option>
        <option value="paid" selected={props.isStatus("paid")}>
          Paid
        </option>
        <option value="pending" selected={props.isStatus("pending")}>
          Pending
        </option>
        <option value="refunded" selected={props.isStatus("refunded")}>
          Refunded
        </option>
      </select>
      <select aria-label="Sort by" onChange={(event) => props.onSort(event.currentTarget.value)}>
        <option value="id" selected={props.isSort("id")}>
          Order number
        </option>
        <option value="total" selected={props.isSort("total")}>
          Total
        </option>
      </select>
    </div>
    <output aria-label="Result count">{props.count}</output>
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
        <For each={props.rows} by={(order) => String(order.id)}>
          {(order) => (
            <tr>
              <td>{Reactive.map(order, (now) => String(now.id))}</td>
              <td>{Reactive.map(order, (now) => now.customer)}</td>
              <td>{Reactive.map(order, (now) => now.status)}</td>
              <td>{Reactive.map(order, (now) => `$${now.total}`)}</td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <Show when={props.empty}>
      <p>No orders match</p>
    </Show>
    <nav aria-label="Pages">
      <button type="button" disabled={props.atFirst} onClick={props.onPrev}>
        Previous page
      </button>
      <output aria-label="Current page">{props.pageLabel}</output>
      <button type="button" disabled={props.atLast} onClick={props.onNext}>
        Next page
      </button>
    </nav>
  </main>
))
