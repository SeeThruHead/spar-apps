import { Effect, Schema, Stream } from "effect"
import { Events, Handle, Props, Reactive, View } from "spar"
import {
  DayCellView,
  EmptyCellView,
  TodayCellView,
  WeekRowView,
} from "./CalendarView.tsx"
import { cellText, dateName, isToday, targetOf } from "./calendar.ts"

export const EmptyCell = View.connect(() => Effect.succeed({}))(EmptyCellView)

const cellFields = {
  day: Schema.Int,
  days: Schema.Int,
  name: Schema.String,
  selected: Props.Reactive(Schema.Boolean),
  counts: Props.Reactive(Schema.Array(Schema.Int)),
  gridFocused: Props.Reactive(Schema.Boolean),
  onSelect: Props.Callback(Schema.Int),
}

export const DayCell = View.taking(
  cellFields,
  Effect.fnUntraced(function* (props) {
    const handle = yield* Handle.make

    yield* Effect.forkScoped(
      Stream.runForEach(props.selected.changes, (now) =>
        now
          ? Effect.flatMap(props.gridFocused.get, (inGrid) =>
              inGrid ? Handle.focus(handle) : Effect.void,
            )
          : Effect.void,
      ),
    )

    return {
      name: props.name,
      tabindex: Reactive.map(props.selected, (now) => (now ? 0 : -1)),
      ariaSelected: Reactive.map(props.selected, (now) => (now ? "true" : "false")),
      text: Reactive.map(props.counts, (counts) => cellText(props.day, counts)),
      handle,
      onClick: [props.onSelect(props.day), Handle.focus(handle)],
      onKeydown: (event: KeyboardEvent) => {
        const target = targetOf(event.key, props.day, props.days)

        return target === null ? [] : [Events.cancel(event), props.onSelect(target)]
      },
    }
  }),
)(DayCellView)

export const TodayCell = View.taking(
  cellFields,
  Effect.fnUntraced(function* (props) {
    const handle = yield* Handle.make

    yield* Effect.forkScoped(
      Stream.runForEach(props.selected.changes, (now) =>
        now
          ? Effect.flatMap(props.gridFocused.get, (inGrid) =>
              inGrid ? Handle.focus(handle) : Effect.void,
            )
          : Effect.void,
      ),
    )

    return {
      name: props.name,
      tabindex: Reactive.map(props.selected, (now) => (now ? 0 : -1)),
      ariaSelected: Reactive.map(props.selected, (now) => (now ? "true" : "false")),
      text: Reactive.map(props.counts, (counts) => cellText(props.day, counts)),
      handle,
      onClick: [props.onSelect(props.day), Handle.focus(handle)],
      onKeydown: (event: KeyboardEvent) => {
        const target = targetOf(event.key, props.day, props.days)

        return target === null ? [] : [Events.cancel(event), props.onSelect(target)]
      },
    }
  }),
)(TodayCellView)

export const WeekRow = View.taking(
  {
    week: Schema.Int,
    offset: Schema.Int,
    days: Schema.Int,
    year: Schema.Int,
    month: Schema.Int,
    selected: Props.Reactive(Schema.Int),
    counts: Props.Reactive(Schema.Array(Schema.Int)),
    gridFocused: Props.Reactive(Schema.Boolean),
    onSelect: Props.Callback(Schema.Int),
  },
  Effect.fnUntraced(function* (props) {
    const cell = (col: number) => {
      const day = props.week * 7 + col - props.offset + 1
      const cellProps = {
        day,
        days: props.days,
        name: dateName(props.year, props.month, day),
        selected: Reactive.map(props.selected, (now) => now === day),
        counts: props.counts,
        gridFocused: props.gridFocused,
        onSelect: props.onSelect,
      }

      if (day < 1 || day > props.days) return View.child(EmptyCell, {})
      if (isToday(props.year, props.month, day)) return View.child(TodayCell, cellProps)

      return View.child(DayCell, cellProps)
    }

    return {
      c0: yield* cell(0),
      c1: yield* cell(1),
      c2: yield* cell(2),
      c3: yield* cell(3),
      c4: yield* cell(4),
      c5: yield* cell(5),
      c6: yield* cell(6),
    }
  }),
)(WeekRowView)
