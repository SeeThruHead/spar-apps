import { Effect, Schema, Stream, pipe } from "effect"
import { Handle, Props, Reactive, UiState, View } from "spar"
import {
  CalendarEvent,
  Layout,
  countText,
  dateOf,
  dayOf,
  eventsOn,
  isToday,
  monthName,
} from "./calendar.ts"
import { DayCellView, GridRowView } from "./GridView.tsx"

const LoadedEvents = Schema.NullOr(Schema.Array(CalendarEvent))

const columns: ReadonlyArray<number> = [0, 1, 2, 3, 4, 5, 6]

export const DayCell = View.taking(
  {
    day: Schema.NullOr(Schema.Int),
    layout: Layout,
    selected: Props.State(Schema.Int),
    events: Props.Reactive(LoadedEvents),
  },
  Effect.fnUntraced(function* ({ day, layout, selected, events }) {
    const handle = yield* Handle.make

    const focusWhenPicked = pipe(
      selected.changes,
      Stream.drop(1),
      Stream.filter((now) => now === day),
      Stream.mapEffect(() => Effect.as(Handle.focus(handle), true)),
    )

    yield* Reactive.fromStream(false, focusWhenPicked)

    return {
      name: day === null ? undefined : `${day} ${monthName(layout.month)} ${layout.year}`,
      number: day === null ? "" : String(day),
      count: Reactive.map(events, (all) =>
        day === null || all === null
          ? ""
          : countText(eventsOn(all, dateOf(layout.year, layout.month, day)).length),
      ),
      ariaSelected: Reactive.map(selected, (now) => (now === day ? "true" : "false")),
      tabStop: Reactive.map(selected, (now) => (now === day ? 0 : -1)),
      current:
        day !== null && isToday(layout.year, layout.month, day) ? "date" : undefined,
      handle,
      onClick:
        day === null
          ? Effect.void
          : Effect.gen(function* () {
              yield* UiState.set(selected, day)
              yield* Handle.focus(handle)
            }),
    }
  }),
)(DayCellView)

export const GridRow = View.taking(
  {
    week: Schema.Int,
    layout: Layout,
    selected: Props.State(Schema.Int),
    events: Props.Reactive(LoadedEvents),
  },
  Effect.fnUntraced(function* ({ week, layout, selected, events }) {
    const cells = yield* pipe(
      Reactive.succeed(columns),
      Reactive.mapBy((column: number) => String(column), DayCell, (_column, key) => ({
        day: dayOf(layout, week * 7 + Number(key)),
        layout,
        selected,
        events,
      })),
    )

    return { cells }
  }),
)(GridRowView)
