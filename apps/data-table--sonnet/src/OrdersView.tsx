import { Schema } from "effect"
import { Props, Reactive, View } from "spar"

export const OrderRowView = View.make(
  "OrderRowView",
  {
    id: Props.Reactive(Schema.String),
    customer: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    total: Props.Reactive(Schema.String),
  },
  (props) => (
    <tr>
      <td>{props.id}</td>
      <td>{props.customer}</td>
      <td>{props.status}</td>
      <td>{props.total}</td>
    </tr>
  ),
)

export const NoMatchView = View.make("NoMatchView", {}, () => <p>No orders match</p>)

export const OrdersView = View.make(
  "OrdersView",
  {
    text: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    sort: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.String),
    rows: Props.Element,
    noMatch: Props.Element,
    count: Props.Reactive(Schema.String),
    pageLabel: Props.Reactive(Schema.String),
    previousDisabled: Props.Reactive(Schema.Boolean),
    nextDisabled: Props.Reactive(Schema.Boolean),
    onText: Props.Callback(Schema.String),
    onStatus: Props.Callback(Schema.String),
    onSort: Props.Callback(Schema.String),
    onPrevious: Props.Action,
    onNext: Props.Action,
  },
  (props) => (
    <main class="orders">
      <h1>Orders</h1>
      <div class="filters">
        <input
          type="search"
          role="searchbox"
          aria-label="Filter by customer"
          value={props.text}
          onInput={(event) => props.onText(event.currentTarget.value)}
        />
        <select aria-label="Status" onChange={(event) => props.onStatus(event.currentTarget.value)}>
          <option value="all" selected={Reactive.map(props.status, (now) => now === "all")}>
            All
          </option>
          <option value="paid" selected={Reactive.map(props.status, (now) => now === "paid")}>
            Paid
          </option>
          <option value="pending" selected={Reactive.map(props.status, (now) => now === "pending")}>
            Pending
          </option>
          <option
            value="refunded"
            selected={Reactive.map(props.status, (now) => now === "refunded")}
          >
            Refunded
          </option>
        </select>
        <select aria-label="Sort by" onChange={(event) => props.onSort(event.currentTarget.value)}>
          <option value="id" selected={Reactive.map(props.sort, (now) => now === "id")}>
            Order number
          </option>
          <option value="total" selected={Reactive.map(props.sort, (now) => now === "total")}>
            Total
          </option>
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
        <tbody>{props.rows}</tbody>
      </table>
      {props.noMatch}
      <output role="status" aria-label="Result count">
        {props.count}
      </output>
      <nav aria-label="Pages">
        <button type="button" disabled={props.previousDisabled} onClick={props.onPrevious}>
          Previous page
        </button>
        <output role="status" aria-label="Current page">
          {props.pageLabel}
        </output>
        <button type="button" disabled={props.nextDisabled} onClick={props.onNext}>
          Next page
        </button>
      </nav>
    </main>
  ),
)
