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
