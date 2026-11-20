import { Schema } from "effect"
import { Props, View } from "spar"

export const StockRowView = View.make(
  "StockRowView",
  {
    symbol: Schema.String,
    name: Props.Reactive(Schema.String),
    price: Props.Reactive(Schema.String),
    change: Props.Reactive(Schema.String),
  },
  (props) => (
    <tr>
      <th scope="row" role="rowheader">
        {props.symbol}
      </th>
      <td>{props.name}</td>
      <td>{props.price}</td>
      <td>{props.change}</td>
    </tr>
  ),
)

export const StockPageView = View.make(
  "StockPageView",
  {
    status: Props.Reactive(Schema.String),
    updates: Props.Reactive(Schema.Finite),
    count: Props.Reactive(Schema.Finite),
    none: Props.Reactive(Schema.String),
    onFilter: Props.Callback(Schema.String),
    rows: Props.Element,
  },
  (props) => (
    <main>
      <h1>Stock ticker</h1>
      <p>
        <output role="status" aria-label="Feed status">
          {props.status}
        </output>
      </p>
      <p>
        <output role="status" aria-label="Updates received">
          {props.updates}
        </output>
      </p>
      <p>
        <output role="status" aria-label="Rows shown">
          {props.count}
        </output>
      </p>
      <input
        type="text"
        role="textbox"
        aria-label="Filter"
        onInput={(event) => props.onFilter(event.currentTarget.value)}
      />
      <table aria-label="Stocks">
        <thead>
          <tr>
            <th scope="col">Symbol</th>
            <th scope="col">Name</th>
            <th scope="col">Price</th>
            <th scope="col">Change</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
      <p>{props.none}</p>
    </main>
  ),
)
