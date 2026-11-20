import { Schema } from "effect"
import { Props, View } from "spar"

export const ActivityItemView = View.make(
  "ActivityItemView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const OrderPageView = View.make(
  "OrderPageView",
  {
    status: Props.Reactive(Schema.String),
    disabled: Props.Reactive(Schema.Boolean),
    items: Props.Element,
    onCancel: Props.Action,
  },
  ({ status, disabled, items, onCancel }) => (
    <main>
      <h1>Order 1042</h1>
      <p role="status" aria-label="Order status">
        {status}
      </p>
      <ul aria-label="Activity">{items}</ul>
      <button type="button" disabled={disabled} onClick={onCancel}>
        Cancel order
      </button>
    </main>
  ),
)
