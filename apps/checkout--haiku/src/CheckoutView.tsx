import { Schema } from "effect"
import { TextField } from "@spar/ui"
import { Events, Form, Props, View } from "spar"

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
      <button type="button" onClick={props.onAdd}>
        {`Add one ${props.name}`}
      </button>{" "}
      <button type="button" onClick={props.onRemove}>
        {`Remove one ${props.name}`}
      </button>
    </li>
  ),
)

export const OrderLineView = View.make(
  "OrderLineView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const CheckoutView = View.make(
  "CheckoutView",
  {
    lines: Props.Element,
    total: Props.Reactive(Schema.String),
    orderState: Props.Reactive(Schema.String),
    refusal: Props.Reactive(Schema.String),
    placing: Props.Reactive(Schema.Boolean),
    field: Form.Field(Schema.String),
    onSubmit: Props.Action,
    ordersReceived: Props.Reactive(Schema.Int),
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
        <TextField
          id="checkout-email"
          label="Email"
          hint="Your receipt is sent here"
          type="text"
          field={props.field}
        />
        <button type="submit" disabled={props.placing}>
          Place order
        </button>
        <p role="alert" aria-label={props.refusal}>
          {props.refusal}
        </p>
      </form>
      <p>
        <output aria-label="Order state">{props.orderState}</output>
      </p>
      <section aria-label="Server orders">
        <p>
          <output aria-label="Orders received">{props.ordersReceived}</output>
        </p>
        <ul>{props.orders}</ul>
      </section>
    </main>
  ),
)
