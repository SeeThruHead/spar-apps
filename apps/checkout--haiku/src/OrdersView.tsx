import { Schema } from "effect"
import { Props, View } from "spar"

export const OrderLineView = View.make(
  "OrderLineView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const OrdersView = View.make(
  "OrdersView",
  {
    count: Props.Reactive(Schema.String),
    orders: Props.Element,
  },
  (props) => (
    <section aria-label="Server orders">
      <p>
        Orders received <output aria-label="Orders received">{props.count}</output>
      </p>
      <ul>{props.orders}</ul>
    </section>
  ),
)
