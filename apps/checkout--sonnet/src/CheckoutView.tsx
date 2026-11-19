import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const CartLineView = View.make(
  "CartLineView",
  {
    name: Schema.String,
    quantity: Props.Reactive(Schema.Int),
    onAdd: Props.Action,
    onRemove: Props.Action,
  },
  (props) => (
    <li>
      <span>{props.name}</span>{" "}
      <output aria-label={`${props.name} quantity`}>{props.quantity}</output>{" "}
      <button type="button" aria-label={`Add one ${props.name}`} onClick={props.onAdd}>
        +
      </button>{" "}
      <button type="button" aria-label={`Remove one ${props.name}`} onClick={props.onRemove}>
        -
      </button>
    </li>
  ),
)

export const OrderRowView = View.make(
  "OrderRowView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const AlertView = View.make(
  "AlertView",
  { message: Props.Reactive(Schema.String) },
  ({ message }) => <p role="alert">{message}</p>,
)

export const CheckoutView = View.make(
  "CheckoutView",
  {
    lines: Props.Element,
    total: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onSubmit: Props.Action,
    busy: Props.Reactive(Schema.Boolean),
    alert: Props.Element,
    orderState: Props.Reactive(Schema.String),
    received: Props.Reactive(Schema.String),
    orders: Props.Element,
  },
  (props) => (
    <main>
      <h1>Your cart</h1>
      <ul aria-label="Cart">{props.lines}</ul>
      <p>
        Total <output aria-label="Total">{props.total}</output>
      </p>
      <form aria-label="Checkout" onSubmit={Events.prevent(props.onSubmit)}>
        <label>
          Email
          <input
            type="text"
            value={props.email}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
        </label>
        <button type="submit" disabled={props.busy}>
          Place order
        </button>
        {props.alert}
      </form>
      <output aria-label="Order state">{props.orderState}</output>
      <section aria-label="Server orders">
        <h2>Server orders</h2>
        <p>
          Received <output aria-label="Orders received">{props.received}</output>
        </p>
        <ul aria-label="Orders">{props.orders}</ul>
      </section>
    </main>
  ),
)
