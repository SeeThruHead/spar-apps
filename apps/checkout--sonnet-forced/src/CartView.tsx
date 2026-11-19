import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"

export const LineView = View.make(
  "LineView",
  {
    name: Schema.String,
    quantity: Props.Reactive(Schema.String),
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

export const CartView = View.make(
  "CartView",
  {
    lines: Props.Element,
    total: Props.Reactive(Schema.String),
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    noError: Props.Reactive(Schema.Boolean),
    error: Props.Reactive(Schema.String),
    orderState: Props.Reactive(Schema.String),
    onSubmit: Props.Action,
  },
  (props) => (
    <section class="cart" aria-label="Cart section">
      <h1>Your cart</h1>
      <ul aria-label="Cart">{props.lines}</ul>
      <p>
        Total <output aria-label="Total">{props.total}</output>
      </p>
      <form aria-label="Checkout" onSubmit={Events.prevent(props.onSubmit)}>
        <label>
          Email <input type="text" {...Form.text(props.field)} />
        </label>
        <button type="submit" disabled={props.busy}>
          Place order
        </button>
        <p role="alert" hidden={props.noError}>
          {props.error}
        </p>
      </form>
      <p>
        <output aria-label="Order state">{props.orderState}</output>
      </p>
    </section>
  ),
)
