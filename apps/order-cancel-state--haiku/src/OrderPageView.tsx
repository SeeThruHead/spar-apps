import { Schema } from "effect"
import { Props, View } from "spar"

export const ActivityRowView = View.make(
  "ActivityRowView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const OrderPageView = View.make(
  "OrderPageView",
  {
    status: Props.Reactive(Schema.String),
    cancelDisabled: Props.Reactive(Schema.Boolean),
    activity: Props.Element,
    onCancel: Props.Action,
  },
  (props) => (
    <main class="order">
      <h1>Order 1042</h1>
      <p role="status" aria-label="Order status">
        {props.status}
      </p>
      <p>
        <button
          type="button"
          class="spar-button"
          disabled={props.cancelDisabled}
          onClick={props.onCancel}
        >
          Cancel order
        </button>
      </p>
      <ul aria-label="Activity">{props.activity}</ul>
    </main>
  ),
)
