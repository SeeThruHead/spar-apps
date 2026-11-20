import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { TextField } from "@spar/ui"

export const SeatView = View.make(
  "SeatView",
  {
    label: Schema.String,
    number: Schema.String,
    disabled: Props.Reactive(Schema.Boolean),
    pressed: Props.Reactive(Schema.Literals(["true", "false"])),
    onPress: Props.Action,
  },
  (props) => (
    <span role="gridcell">
      <button
        type="button"
        class="seat"
        aria-label={props.label}
        aria-pressed={props.pressed}
        disabled={props.disabled}
        onClick={props.onPress}
      >
        {props.number}
      </button>
    </span>
  ),
)

export const SeatRowView = View.make(
  "SeatRowView",
  { letter: Schema.String, cells: Props.Element },
  (props) => (
    <div role="row" class="seat-row">
      <span role="rowheader">{props.letter}</span>
      {props.cells}
    </div>
  ),
)

export const SeatMapView = View.make("SeatMapView", { rows: Props.Element }, (props) => (
  <div role="grid" aria-label="Seat map" class="seat-map">
    {props.rows}
  </div>
))

export const LoadingNoteView = View.make("LoadingNoteView", {}, () => <p>Loading seats…</p>)

export const AlertView = View.make(
  "AlertView",
  { text: Props.Reactive(Schema.String) },
  (props) => <p role="alert">{props.text}</p>,
)

export const RedirectView = View.make("RedirectView", {}, () => <span />)

export const ChooseView = View.make(
  "ChooseView",
  {
    loading: Props.Element,
    map: Props.Element,
    selection: Props.Reactive(Schema.String),
    alert: Props.Element,
    cantHold: Props.Reactive(Schema.Boolean),
    onHold: Props.Action,
    away: Props.Element,
  },
  (props) => (
    <section>
      <h1>Choose your seats</h1>
      {props.loading}
      {props.map}
      <p role="status" aria-label="Selection">
        {props.selection}
      </p>
      {props.alert}
      <button type="button" disabled={props.cantHold} onClick={props.onHold}>
        Hold seats
      </button>
      {props.away}
    </section>
  ),
)

export const HoldingView = View.make(
  "HoldingView",
  {
    seats: Props.Reactive(Schema.String),
    total: Props.Reactive(Schema.String),
    timeLeft: Props.Reactive(Schema.String),
    nameField: Form.Field(Schema.String),
    cardField: Form.Field(Schema.String),
    processing: Props.Reactive(Schema.String),
    paying: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
    onRelease: Props.Action,
  },
  (props) => (
    <section>
      <h1>Pay for your seats</h1>
      <p>Seats: {props.seats}</p>
      <p>Total: €{props.total}</p>
      <p role="status" aria-label="Time left">
        {props.timeLeft}
      </p>
      <form aria-label="Payment" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField
          id="name-on-card"
          label="Name on card"
          hint="As printed on the card"
          type="text"
          field={props.nameField}
        />
        <TextField
          id="card-number"
          label="Card number"
          hint="16 digits"
          type="text"
          field={props.cardField}
        />
        <button type="submit" disabled={props.paying}>
          Pay
        </button>
      </form>
      <p>{props.processing}</p>
      <button type="button" disabled={props.paying} onClick={props.onRelease}>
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
    <section>
      <h1>Booked</h1>
      <p>Booking reference: {props.reference}</p>
      <p>Seats: {props.seats}</p>
      <button type="button" onClick={props.onAgain}>
        Book more seats
      </button>
    </section>
  ),
)

export const ExpiredView = View.make("ExpiredView", { onAgain: Props.Action }, (props) => (
  <section>
    <h1>Hold expired</h1>
    <p>Your hold ran out after 2 minutes and the seats were released.</p>
    <button type="button" onClick={props.onAgain}>
      Choose again
    </button>
  </section>
))

export const PayPageView = View.make(
  "PayPageView",
  {
    holding: Props.Element,
    booked: Props.Element,
    expired: Props.Element,
    away: Props.Element,
  },
  (props) => (
    <section>
      {props.holding}
      {props.booked}
      {props.expired}
      {props.away}
    </section>
  ),
)

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <main>{props.page}</main>
))

export const NotFoundView = View.make("NotFoundView", {}, () => <p>Page not found</p>)
