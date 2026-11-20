import { Schema } from "effect"
import { Props, View } from "spar"

export const SeatView = View.make(
  "SeatView",
  {
    seat: Schema.String,
    pressed: Props.Reactive(Schema.String),
    disabled: Props.Reactive(Schema.Boolean),
    onPress: Props.Action,
  },
  (props) => (
    <div role="gridcell">
      <button
        type="button"
        aria-label={`Seat ${props.seat}`}
        aria-pressed={props.pressed}
        disabled={props.disabled}
        onClick={props.onPress}
      >
        {props.seat}
      </button>
    </div>
  ),
)

export const SeatRowView = View.make(
  "SeatRowView",
  {
    letter: Schema.String,
    cells: Props.Element,
  },
  (props) => (
    <div role="row">
      <span role="rowheader">{props.letter}</span>
      {props.cells}
    </div>
  ),
)

export const SeatGridView = View.make(
  "SeatGridView",
  {
    rows: Props.Element,
  },
  (props) => (
    <div role="grid" aria-label="Seat map">
      {props.rows}
    </div>
  ),
)

export const NoticeView = View.make(
  "NoticeView",
  {
    text: Props.Reactive(Schema.String),
  },
  (props) => <p role="alert">{props.text}</p>,
)

export const ChoosingView = View.make(
  "ChoosingView",
  {
    loading: Props.Reactive(Schema.String),
    seatMap: Props.Element,
    selection: Props.Reactive(Schema.String),
    notice: Props.Element,
    holdDisabled: Props.Reactive(Schema.Boolean),
    onHold: Props.Action,
  },
  (props) => (
    <section class="choosing">
      <h1>Choose your seats</h1>
      <p>{props.loading}</p>
      {props.seatMap}
      <p role="status" aria-label="Selection">
        {props.selection}
      </p>
      {props.notice}
      <button type="button" disabled={props.holdDisabled} onClick={props.onHold}>
        Hold seats
      </button>
    </section>
  ),
)
