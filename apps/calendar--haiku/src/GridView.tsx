import { Schema } from "effect"
import { Props, View } from "spar"

export const GridRowView = View.make("GridRow", { cells: Props.Element }, (props) => (
  <tr role="row">{props.cells}</tr>
))

export const DayCellView = View.make(
  "DayCell",
  {
    name: Schema.UndefinedOr(Schema.String),
    number: Schema.String,
    count: Props.Reactive(Schema.String),
    ariaSelected: Props.Reactive(Schema.String),
    tabStop: Props.Reactive(Schema.Int),
    current: Schema.UndefinedOr(Schema.String),
    handle: Props.Handle,
    onClick: Props.Action,
  },
  (props) => (
    <td
      role="gridcell"
      aria-label={props.name}
      aria-selected={props.ariaSelected}
      aria-current={props.current}
      tabIndex={props.tabStop}
      ref={props.handle}
      onClick={props.onClick}
    >
      <span>{props.number}</span> <span>{props.count}</span>
    </td>
  ),
)
