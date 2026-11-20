import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const ShopLineView = View.make(
  "ShopLineView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const NearbyView = View.make(
  "NearbyView",
  { rows: Props.Element },
  ({ rows }) => <ul aria-label="Nearby stores">{rows}</ul>,
)

export const AlertView = View.make(
  "AlertView",
  { message: Props.Reactive(Schema.String) },
  ({ message }) => <p role="alert">{message}</p>,
)

export const LocatorView = View.make(
  "LocatorView",
  {
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    status: Props.Reactive(Schema.String),
    alert: Props.Element,
    nearby: Props.Element,
    onSubmit: Props.Action,
  },
  (props) => (
    <main>
      <h1>Store locator</h1>
      <form aria-label="Find stores" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField
          id="address"
          label="Address"
          hint="A street address or a place"
          type="text"
          field={props.field}
        />
        <SubmitButton label="Find stores" busy={props.busy} />
      </form>
      <p role="status" aria-label="Search status">
        {props.status}
      </p>
      {props.alert}
      {props.nearby}
    </main>
  ),
)
