import { Effect, Schema } from "effect"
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
  withStore,
} from "spar"
import type { Query } from "spar"
import { OrdersQuery, Params, decode, encode, ordersRoute, pagesOf, toInput } from "./Orders.ts"
import type { View } from "./Orders.ts"
import type { OrdersResult, ServerUnreachable } from "./server/Server.ts"

type Needs = {
  readonly params: Reactive.Reactive<Params>
  readonly orders: Query.Handle<OrdersResult, ServerUnreachable>
}

const withControls = (props: Needs) =>
  Effect.gen(function* () {
    const now = yield* props.params.get
    const draft = yield* UiState.make("draft", Schema.String, now.text ?? "")
    const paging = yield* Reactive.zip(props.params, props.orders.latest)

    return {
      draft,
      pageText: Reactive.map(
        paging,
        ([params, latest]) => `Page ${decode(params).page} of ${pagesOf(latest?.total)}`,
      ),
      onFirst: Reactive.map(paging, ([params]) => decode(params).page <= 1),
      onLast: Reactive.map(
        paging,
        ([params, latest]) => decode(params).page >= pagesOf(latest?.total),
      ),
    }
  })

const OrdersView = compose(
  withProps({ params: Props.Reactive(Params) }),
  withQuery("orders", OrdersQuery, (props) => Reactive.map(props.params, toInput)),
  withStore(Router.Router, (router) => ({
    go: (next: Params) => router.go(ordersRoute, next),
  })),
  withEffectProps(withControls),
  withHandlers((props) => {
    const change = (patch: Partial<View>) =>
      Effect.flatMap(props.params.get, (now) => props.go(encode({ ...decode(now), ...patch })))

    const step = (by: number) =>
      Effect.flatMap(props.params.get, (now) =>
        props.go(encode({ ...decode(now), page: Math.max(1, decode(now).page + by) })),
      )

    return {
      view: Reactive.map(props.params, decode),
      rows: Reactive.map(props.orders.latest, (latest) => latest?.rows ?? []),
      count: Reactive.map(props.orders.latest, (latest) =>
        latest === null ? "" : `${latest.total} orders`,
      ),
      empty: Reactive.map(props.orders.latest, (latest) => latest !== null && latest.rows.length === 0),
      busy: Reactive.map(props.orders.loading, (loading) => (loading ? "true" : "false")),
      onText: (typed: string) => [
        UiState.set(props.draft, typed),
        change({ text: typed, page: 1 }),
      ],
      onStatus: (value: string) =>
        change({
          status:
            value === "paid" || value === "pending" || value === "refunded" ? value : "all",
          page: 1,
        }),
      onSort: (value: string) => change({ sort: value === "total" ? "total" : "id", page: 1 }),
      onPrev: step(-1),
      onNext: step(1),
    }
  }),
)((props) => (
  <section class="orders">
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
        onChange={(event) => props.onStatus(event.currentTarget.value)}
      >
        <option value="all" selected={Reactive.map(props.view, (now) => now.status === "all")}>
          All
        </option>
        <option value="paid" selected={Reactive.map(props.view, (now) => now.status === "paid")}>
          Paid
        </option>
        <option
          value="pending"
          selected={Reactive.map(props.view, (now) => now.status === "pending")}
        >
          Pending
        </option>
        <option
          value="refunded"
          selected={Reactive.map(props.view, (now) => now.status === "refunded")}
        >
          Refunded
        </option>
      </select>
      <select aria-label="Sort by" onChange={(event) => props.onSort(event.currentTarget.value)}>
        <option value="id" selected={Reactive.map(props.view, (now) => now.sort === "id")}>
          Order number
        </option>
        <option value="total" selected={Reactive.map(props.view, (now) => now.sort === "total")}>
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
              <td>{Reactive.map(order, (now) => now.id)}</td>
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
      <button type="button" disabled={props.onFirst} onClick={props.onPrev}>
        Previous page
      </button>
      <output aria-label="Current page">{props.pageText}</output>
      <button type="button" disabled={props.onLast} onClick={props.onNext}>
        Next page
      </button>
    </nav>
  </section>
))

export const OrdersPage = OrdersView
