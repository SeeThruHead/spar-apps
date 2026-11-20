import { Effect, Schema, pipe } from "effect"
import { Dialog } from "@spar/ui"
import { Props, Reactive, Router, UiState, View } from "spar"
import { AddEventForm } from "./AddEvent.ts"
import { AddedStore } from "./AddedStore.ts"
import { CalEvent } from "./api.ts"
import {
  EventListView,
  EventRowView,
  LoadingView,
  MonthView,
  NoEventsView,
} from "./CalendarView.tsx"
import { WeekRow } from "./Cells.ts"
import {
  countsOf,
  dayEvents,
  daysIn,
  isoDate,
  merge,
  offsetOf,
  step,
  titleOf,
  today,
} from "./calendar.ts"
import { MonthQuery } from "./MonthQuery.ts"
import { monthRoute, todayParams } from "./routes.ts"

const LoadingStatus = View.connect(() => Effect.succeed({}))(LoadingView)

const NoEvents = View.connect(() => Effect.succeed({}))(NoEventsView)

const EventList = View.taking(
  { events: Props.Reactive(Schema.Array(CalEvent)) },
  Effect.fnUntraced(function* ({ events }) {
    return {
      items: yield* pipe(
        events,
        Reactive.mapBy(
          (event: CalEvent) => String(event.id),
          EventRowView,
          (event) => ({ text: Reactive.map(event, (now) => `${now.time} ${now.title}`) }),
        ),
      ),
    }
  }),
)(EventListView)

export const MonthPage = View.taking(
  { year: Schema.Int, month: Schema.Int },
  Effect.fnUntraced(function* ({ year, month }) {
    const router = yield* Router.Router
    const added = yield* AddedStore
    const query = yield* MonthQuery.ask({ year, month })
    const days = daysIn(year, month)
    const offset = offsetOf(year, month)
    const selected = yield* UiState.make(
      "selected",
      Schema.Int,
      today.year === year && today.month === month ? today.day : 1,
    )
    const gridFocus = yield* UiState.make("gridFocus", Schema.Boolean, false)
    const adding = yield* UiState.make("adding", Schema.Boolean, false)
    const pair = yield* Reactive.zip(query.value, added.select.added)
    const all = Reactive.map(pair, ([loaded, extra]) =>
      loaded === null ? null : merge(loaded, extra, year, month),
    )
    const shown = yield* Reactive.zip(all, selected)
    const chosen = Reactive.map(shown, ([events, day]) =>
      events === null ? [] : dayEvents(events, isoDate(year, month, day)),
    )
    const title = titleOf(year, month)
    const weeks = Array.from({ length: Math.ceil((offset + days) / 7) }, (_, week) => week)
    const close = UiState.set(adding, false)

    return {
      title,
      prev: router.link(monthRoute, step(year, month, -1)),
      next: router.link(monthRoute, step(year, month, 1)),
      today: router.link(monthRoute, todayParams),
      loading: yield* pipe(
        Reactive.map(all, (events) => events === null),
        Reactive.when(LoadingStatus, {}),
      ),
      rows: yield* pipe(
        Reactive.succeed(weeks),
        Reactive.mapBy(
          (week: number) => String(week),
          WeekRow,
          (_week, key) => ({
            week: Number(key),
            offset,
            days,
            year,
            month,
            selected,
            counts: Reactive.map(all, (events) =>
              events === null ? [] : countsOf(events, year, month, days),
            ),
            gridFocused: gridFocus,
            onSelect: (day: number) => UiState.set(selected, day),
          }),
        ),
      ),
      addDisabled: Reactive.map(all, (events) => events === null),
      onAdd: UiState.set(adding, true),
      onFocusIn: UiState.set(gridFocus, true),
      onFocusOut: UiState.set(gridFocus, false),
      dayHeading: Reactive.map(
        selected,
        (day) => `Events on ${day} ${titleOf(year, month)}`,
      ),
      list: yield* pipe(
        Reactive.map(shown, ([events, day]) =>
          events !== null && dayEvents(events, isoDate(year, month, day)).length > 0,
        ),
        Reactive.when(EventList, { events: chosen }),
      ),
      empty: yield* pipe(
        Reactive.map(shown, ([events, day]) =>
          events !== null && dayEvents(events, isoDate(year, month, day)).length === 0,
        ),
        Reactive.when(NoEvents, {}),
      ),
      dialog: yield* pipe(
        adding,
        Reactive.when(
          Dialog(
            { id: "add-event", title: "Add event" },
            View.child(AddEventForm, {
              year,
              month,
              day: selected,
              onCancel: close,
              onDone: close,
            }),
          ),
          { onClose: close },
        ),
      ),
    }
  }),
)(MonthView)
