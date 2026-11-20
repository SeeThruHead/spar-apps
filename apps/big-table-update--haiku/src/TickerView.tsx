import { Schema } from "effect"
import { Props, View } from "spar"

export const TickerView = View.make(
  "TickerView",
  {
    feedStatus: Props.Reactive(Schema.String),
    updates: Props.Reactive(Schema.String),
    rowsShown: Props.Reactive(Schema.String),
    onFilter: Props.Callback(Schema.String),
    rows: Props.Element,
    noMatch: Props.Reactive(Schema.String),
  },
  (props) => (
    <main class="ticker">
      <h1>Stock ticker</h1>
      <p class="status">
        <span role="status" aria-label="Feed status">
          {props.feedStatus}
        </span>{" "}
        <span role="status" aria-label="Updates received">
          {props.updates}
        </span>{" "}
        <span role="status" aria-label="Rows shown">
          {props.rowsShown}
        </span>
      </p>
      <p>
        <input
          type="text"
          aria-label="Filter"
          onInput={(event) => props.onFilter(event.currentTarget.value)}
        />
      </p>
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
      <p class="no-match">{props.noMatch}</p>
    </main>
  ),
)
