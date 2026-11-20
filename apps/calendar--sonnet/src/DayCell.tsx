import { Effect, Schema, Stream } from "effect"
import { Handle, Props, Reactive, compose, withEffect, withHandlers, withProps } from "spar"
import { countLabel, daysIn, isToday, isoOf, monthName, target } from "./dates.ts"
import { CalEvent } from "./model.ts"

const withHandle = () => Effect.map(Handle.make, (handle) => ({ handle }))

const currentOf = (today: boolean): "date" | undefined => (today ? "date" : undefined)

export const DayCell = compose(
  withProps({
    day: Schema.Int,
    year: Schema.Int,
    month: Schema.Int,
    selected: Props.Reactive(Schema.Int),
    events: Props.Reactive(Schema.Array(CalEvent)),
    onSelect: Props.Callback(Schema.Int),
  }),
  withHandle,
  withHandlers((props) => ({
    label: String(props.day),
    name: `${props.day} ${monthName(props.month)} ${props.year}`,
    current: currentOf(isToday(props.year, props.month, props.day)),
    isSelected: Reactive.map(props.selected, (day) => day === props.day),
    tab: Reactive.map(props.selected, (day) => (day === props.day ? 0 : -1)),
    countText: Reactive.map(props.events, (all) =>
      countLabel(all.filter((event) => event.date === isoOf(props.year, props.month, props.day)).length),
    ),
    onClick: props.onSelect(props.day),
    onKey: (event: KeyboardEvent) =>
      keyAction(target(event.key, props.day, daysIn(props.year, props.month)), props.onSelect),
  })),
  withEffect(
    (props: {
      readonly selected: Reactive.Reactive<number>
      readonly day: number
      readonly handle: Handle.Handle
    }) =>
      Stream.runForEach(
        Stream.filter(Stream.drop(props.selected.changes, 1), (day) => day === props.day),
        () => Handle.focus(props.handle),
      ),
  ),
)((props) => (
  <div
    role="gridcell"
    ref={props.handle}
    aria-label={props.name}
    aria-selected={props.isSelected}
    aria-current={props.current}
    tabIndex={props.tab}
    onClick={props.onClick}
    onKeydown={props.onKey}
  >
    <span>{props.label}</span>
    <span>{props.countText}</span>
  </div>
))

function keyAction<A>(next: number | null, select: (day: number) => A): A | never[] {
  return next === null ? [] : select(next)
}
