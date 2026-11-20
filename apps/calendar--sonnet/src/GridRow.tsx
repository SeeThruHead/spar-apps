import { Schema } from "effect"
import { For, Props, compose, withHandlers, withProps } from "spar"
import { DayCell } from "./DayCell.tsx"
import { weekCells } from "./dates.ts"
import { CalEvent } from "./model.ts"

export const GridRow = compose(
  withProps({
    week: Schema.Int,
    year: Schema.Int,
    month: Schema.Int,
    selected: Props.Reactive(Schema.Int),
    events: Props.Reactive(Schema.Array(CalEvent)),
    onSelect: Props.Callback(Schema.Int),
  }),
  withHandlers((props) => ({
    lead: weekCells(props.year, props.month, props.week).lead,
    days: weekCells(props.year, props.month, props.week).days,
    trail: weekCells(props.year, props.month, props.week).trail,
  })),
)((props) => (
  <div role="row">
    <For each={props.lead} by={(day) => String(day)}>
      {() => <div role="gridcell" />}
    </For>
    <For each={props.days} by={(day) => String(day)}>
      {(_day, key) => (
        <DayCell
          day={Number(key)}
          year={props.year}
          month={props.month}
          selected={props.selected}
          events={props.events}
          onSelect={props.onSelect}
        />
      )}
    </For>
    <For each={props.trail} by={(day) => String(day)}>
      {() => <div role="gridcell" />}
    </For>
  </div>
))
