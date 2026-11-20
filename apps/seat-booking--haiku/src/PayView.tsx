import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { TextField } from "@spar/ui"

export const HoldView = View.make(
  "HoldView",
  {
    seats: Props.Reactive(Schema.String),
    total: Props.Reactive(Schema.String),
    timeLeft: Props.Reactive(Schema.String),
    processing: Props.Reactive(Schema.String),
    name: Form.Field(Schema.String),
    card: Form.Field(Schema.String),
    payDisabled: Props.Reactive(Schema.Boolean),
    releaseDisabled: Props.Reactive(Schema.Boolean),
    onPay: Props.Action,
    onRelease: Props.Action,
  },
  (props) => (
    <section class="hold">
      <h1>Pay for your seats</h1>
      <p>{props.seats}</p>
      <p>{props.total}</p>
      <p role="status" aria-label="Time left">
        {props.timeLeft}
      </p>
      <p>{props.processing}</p>
      <form aria-label="Payment" onSubmit={Events.prevent(props.onPay)}>
        <TextField
          id="name-on-card"
          label="Name on card"
          hint="As printed on the card"
          type="text"
          field={props.name}
        />
        <TextField
          id="card-number"
          label="Card number"
          hint="Spaces are fine"
          type="text"
          field={props.card}
        />
        <button type="submit" disabled={props.payDisabled}>
          Pay
        </button>
      </form>
      <button type="button" disabled={props.releaseDisabled} onClick={props.onRelease}>
        Release seats
      </button>
    </section>
  ),
)

export const BookedView = View.make(
  "BookedView",
  {
    reference: Props.Reactive(Schema.String),
    seats: Props.Reactive(Schema.String),
    onAgain: Props.Action,
  },
  (props) => (
    <section class="booked">
      <h1>Booked</h1>
      <p>{props.reference}</p>
      <p>{props.seats}</p>
      <button type="button" onClick={props.onAgain}>
        Book more seats
      </button>
    </section>
  ),
)

export const ExpiredView = View.make(
  "ExpiredView",
  {
    onAgain: Props.Action,
  },
  (props) => (
    <section class="expired">
      <h1>Hold expired</h1>
      <p>Your hold ran out after 2 minutes and the seats were released.</p>
      <button type="button" onClick={props.onAgain}>
        Choose again
      </button>
    </section>
  ),
)

export const PayView = View.make(
  "PayView",
  {
    holding: Props.Element,
    booked: Props.Element,
    expired: Props.Element,
  },
  (props) => (
    <div class="pay">
      {props.holding}
      {props.booked}
      {props.expired}
    </div>
  ),
)
