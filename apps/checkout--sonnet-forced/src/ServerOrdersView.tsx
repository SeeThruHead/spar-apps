import { Schema } from "effect"
import { Props, View } from "spar"

export const OrderRowView = View.make(
  "OrderRowView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const ServerOrdersView = View.make(
  "ServerOrdersView",
  { count: Props.Reactive(Schema.String), rows: Props.Element },
  (props) => (
    <section class="server-orders" aria-label="Server orders">
      <h2>Server orders</h2>
      <p>
        Received <output aria-label="Orders received">{props.count}</output>
      </p>
      <ul aria-label="Orders">{props.rows}</ul>
    </section>
  ),
)
