import { Schema } from "effect"
import { Props, View } from "spar"

export const OrderRowView = View.make(
  "OrderRowView",
  {
    id: Schema.String,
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

export const OrdersPageView = View.make(
  "OrdersPageView",
  {
    text: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    sort: Props.Reactive(Schema.String),
    rows: Props.Element,
    busy: Props.Reactive(Schema.String),
    count: Props.Reactive(Schema.String),
    noMatch: Props.Reactive(Schema.String),
    pageText: Props.Reactive(Schema.String),
    previousDisabled: Props.Reactive(Schema.Boolean),
    nextDisabled: Props.Reactive(Schema.Boolean),
    onText: Props.Callback(Schema.String),
    onStatus: Props.Callback(Schema.String),
    onSort: Props.Callback(Schema.String),
    onPrevious: Props.Action,
    onNext: Props.Action,
  },
  (props) => (
    <section>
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
      <p>
        <output aria-label="Result count">{props.count}</output>
      </p>
      <p>{props.noMatch}</p>
      <nav aria-label="Pages">
        <button type="button" disabled={props.previousDisabled} onClick={props.onPrevious}>
          Previous page
        </button>{" "}
        <button type="button" disabled={props.nextDisabled} onClick={props.onNext}>
          Next page
        </button>{" "}
        <output aria-label="Current page">{props.pageText}</output>
      </nav>
    </section>
  ),
)

export const ShellView = View.make(
  "ShellView",
  {
    page: Props.Element,
  },
  (props) => <main class="orders-app">{props.page}</main>,
)

export const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)
