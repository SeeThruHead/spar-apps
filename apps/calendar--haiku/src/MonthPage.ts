import { Effect, Schema, pipe } from "effect"
import { Dialog } from "@spar/ui"
import { Reactive, Router, UiState, View } from "spar"
import {
  dateOf,
  dayAfterKey,
  eventsOn,
  layoutOf,
  monthAfter,
  monthBefore,
  monthName,
  monthPath,
  startDay,
  todayMonth,
  todayYear,
  weekCount,
} from "./calendar.ts"
import type { DayItem } from "./calendar.ts"
import { AddEventForm } from "./AddEvent.ts"
import { EventStore } from "./EventStore.ts"
import { GridRow } from "./Grid.ts"
import { MonthEvents } from "./MonthEvents.ts"
import { monthRoute } from "./routes.ts"
import {
  EventItemView,
  EventListView,
  LoadingStatusView,
  MonthView,
  NoEventsView,
} from "./MonthView.tsx"

export const MonthPage = View.taking(
  { year: Schema.String, month: Schema.String },
  Effect.fnUntraced(function* ({ year, month }) {
    const y = Number(year)
    const m = Number(month)
    const layout = layoutOf(y, m)
    const store = yield* EventStore
    const router = yield* Router.Router
    const events = yield* MonthEvents.ask({ year: y, month: m })
    const selected = yield* UiState.make("selected", Schema.Int, startDay(y, m))
    const day = yield* Reactive.zip(selected, events.value)
    const listed = Reactive.map(day, ([now, all]) => eventsOn(all, dateOf(y, m, now)))
    const weeks = Array.from({ length: weekCount(layout) }, (_, week) => week)

    const rows = yield* pipe(
      Reactive.succeed(weeks),
      Reactive.mapBy((week: number) => String(week), GridRow, (_week, key) => ({
        week: Number(key),
        layout,
        selected,
        events: events.value,
      })),
    )

    const items = yield* pipe(
      listed,
      Reactive.mapBy((item: DayItem) => String(item.id), EventItemView, (item) => ({
        text: Reactive.map(item, (now) => `${now.time} ${now.title}`),
      })),
    )

    const eventList = yield* pipe(
      Reactive.map(listed, (now) => now.length > 0),
      Reactive.when(EventListView, { items }),
    )

    const none = yield* pipe(
      Reactive.map(
        day,
        ([now, all]) => all !== null && eventsOn(all, dateOf(y, m, now)).length === 0,
      ),
      Reactive.when(NoEventsView, { text: "No events" }),
    )

    const status = yield* pipe(
      events.loading,
      Reactive.when(LoadingStatusView, { text: "Loading events" }),
    )

    const dialog = yield* pipe(
      store.select.open,
      Reactive.when(
        Dialog(
          { id: "add-event", title: "Add event" },
          View.child(AddEventForm, { day: selected, year: y, month: m }),
        ),
        { onClose: store.commands.dismissed() },
      ),
    )

    const onKeydown = (event: KeyboardEvent) =>
      Effect.gen(function* () {
        const current = yield* selected.get
        const next = dayAfterKey(current, event.key, layout.total)

        if (next !== null) yield* UiState.set(selected, next)
      })

    const before = monthBefore(y, m)
    const after = monthAfter(y, m)

    return {
      title: `${monthName(m)} ${y}`,
      previous: router.link(monthRoute, monthPath(before.year, before.month)),
      following: router.link(monthRoute, monthPath(after.year, after.month)),
      today: router.link(monthRoute, monthPath(todayYear, todayMonth)),
      status,
      addDisabled: events.loading,
      onAdd: store.commands.opened(),
      rows,
      onKeydown,
      dayHeading: Reactive.map(selected, (now) => `Events on ${now} ${monthName(m)} ${y}`),
      eventList,
      none,
      dialog,
    }
  }),
)(MonthView)
