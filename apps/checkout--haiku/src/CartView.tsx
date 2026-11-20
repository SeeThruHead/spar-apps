import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const CartLineView = View.make(
  "CartLineView",
  {
    name: Schema.String,
    quantity: Props.Reactive(Schema.Finite),
    onAdd: Props.Action,
    onRemove: Props.Action,
  },
  (props) => (
    <li>
      <span>{props.name}</span>{" "}
      <output aria-label={`${props.name} quantity`}>{props.quantity}</output>{" "}
      <button onClick={props.onAdd}>{`Add one ${props.name}`}</button>{" "}
      <button onClick={props.onRemove}>{`Remove one ${props.name}`}</button>
    </li>
  ),
)

export const NoticeView = View.make(
  "NoticeView",
  { message: Props.Reactive(Schema.String) },
  (props) => <p role="alert">{props.message}</p>,
)

export const CartView = View.make(
  "CartView",
  {
    rows: Props.Element,
    total: Props.Reactive(Schema.String),
    placing: Props.Reactive(Schema.Boolean),
    orderState: Props.Reactive(Schema.String),
    field: Form.Field(Schema.String),
    notice: Props.Element,
    onSubmit: Props.Action,
  },
  (props) => (
    <section>
      <ul aria-label="Cart">{props.rows}</ul>
      <p>
        Total <output aria-label="Total">{props.total}</output>
      </p>
      <form aria-label="Checkout" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField
          id="checkout-email"
          label="Email"
          hint="Your receipt goes here"
          type="text"
          field={props.field}
        />
        <SubmitButton label="Place order" busy={props.placing} />
      </form>
      {props.notice}
      <p>
        <output aria-label="Order state">{props.orderState}</output>
      </p>
    </section>
  ),
)
