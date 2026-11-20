import { Effect, Schema, Stream } from "effect"
import {
  For,
  Handle,
  Reactive,
  Router,
  Show,
  compose,
  withEffect,
  withProps,
  withStore,
  withUiState,
} from "spar"
import { AddEventDialog } from "./AddEventDialog.tsx"
import { CalendarStore } from "./CalendarStore.ts"
import { Week } from "./Day.tsx"
import { eventsOn, dayLabel, headingOf, monthKey, offsetOf, daysIn, parseMonth, shiftMonth, todayDate, todayParams, weekdayNames, pad2 } from "./domain.ts"
import type { DayItem, Months } from "./domain.ts"
import { monthRoute } from "./routes.ts"

const withMonth = Effect.fnUntraced(function* (props: {
  readonly year: string
  readonly month: string
}) {
  const router = yield* Router.Router
  const parsed = parseMonth(props.year, props.month) ?? { year: 2026, month: 11 }
  const key = monthKey(parsed.year, parsed.month)
  const inMonth = key === todayDate.slice(0, 7)
  const weeks = Math.ceil((offsetOf(parsed.year, parsed.month) + daysIn(parsed.year, parsed.month)) / 7)

  return {
    yearNumber: parsed.year,
    monthNumber: parsed.month,
    monthId: key,
    defaultDate: inMonth ? todayDate : `${key}-${pad2(1)}`,
    heading: headingOf(parsed.year, parsed.month),
    weekdays: weekdayNames,
    weekRows: Array.from({ length: weeks }, (_, index) => ({ key: `w${index}` })),
    prev: router.link(monthRoute, shiftMonth(parsed.year, parsed.month, -1)),
    next: router.link(monthRoute, shiftMonth(parsed.year, parsed.month, 1)),
    todayLink: router.link(monthRoute, todayParams),
  }
})

const dayOf = (months: Months, key: string, date: string) => {
  const loaded = months[key]

  return loaded === undefined ? null : eventsOn(loaded, date)
}

const withDerived = Effect.fnUntraced(function* (props: {
  readonly monthId: string
  readonly defaultDate: string
  readonly picked: Reactive.Reactive<string>
  readonly months: Reactive.Reactive<Months>
}) {
  const selectedDate = Reactive.map(props.picked, (picked) =>
    picked === "" ? props.defaultDate : picked,
  )
  const both = yield* Reactive.zip(props.months, selectedDate)

  return {
    selectedDate,
    loading: Reactive.map(props.months, (months) => months[props.monthId] === undefined),
    eventsHeading: Reactive.map(selectedDate, (date) => `Events on ${dayLabel(date)}`),
    dayItems: Reactive.map(both, ([months, date]): ReadonlyArray<DayItem> =>
      (dayOf(months, props.monthId, date) ?? []).map((event, index) => ({
        id: String(index),
        text: `${event.time} ${event.title}`,
      })),
    ),
    hasEvents: Reactive.map(both, ([months, date]) => (dayOf(months, props.monthId, date)?.length ?? 0) > 0),
    noEvents: Reactive.map(both, ([months, date]) => dayOf(months, props.monthId, date)?.length === 0),
  }
})

const withAddButton = () => Effect.map(Handle.make, (addButton) => ({ addButton }))

const requestMonth = Effect.fnUntraced(function* (props: {
  readonly yearNumber: number
  readonly monthNumber: number
}) {
  const store = yield* CalendarStore
  const asked = yield* store.select.requested.get

  yield* store.commands.dialogClosed()
  if (!asked.includes(monthKey(props.yearNumber, props.monthNumber))) {
    yield* store.commands.monthRequested({ year: props.yearNumber, month: props.monthNumber })
  }
})

const returnFocus = (props: {
  readonly dialogOpen: Reactive.Reactive<boolean>
  readonly addButton: Handle.Handle
}) =>
  Stream.runForEach(Stream.drop(Stream.changes(props.dialogOpen.changes), 1), (open) =>
    open ? Effect.void : Handle.focus(props.addButton),
  )

export const MonthPage = compose(
  withProps({ year: Schema.String, month: Schema.String }),
  withUiState("picked", Schema.String, ""),
  withMonth,
  withStore(CalendarStore, (store) => ({
    months: store.select.months,
    dialogOpen: store.select.dialogOpen,
    onOpen: store.commands.dialogOpened(),
  })),
  withDerived,
  withAddButton,
  withEffect(requestMonth),
  withEffect(returnFocus),
)((props) => (
  <section class="month">
    <h1>{props.heading}</h1>
    <div class="links">
      <a href={props.prev.href} onClick={props.prev.onClick}>
        Previous month
      </a>
      <a href={props.next.href} onClick={props.next.onClick}>
        Next month
      </a>
      <a href={props.todayLink.href} onClick={props.todayLink.onClick}>
        Today
      </a>
    </div>
    <Show when={props.loading}>
      <p role="status">Loading events</p>
    </Show>
    <div role="grid" aria-label={props.heading} class="grid">
      <div role="row">
        <div role="columnheader">Mon</div>
        <div role="columnheader">Tue</div>
        <div role="columnheader">Wed</div>
        <div role="columnheader">Thu</div>
        <div role="columnheader">Fri</div>
        <div role="columnheader">Sat</div>
        <div role="columnheader">Sun</div>
      </div>
      <For each={props.weekRows} by={(week) => week.key}>
        {(_week, key) => (
          <Week
            year={props.yearNumber}
            month={props.monthNumber}
            index={Number(key.slice(1))}
            defaultDate={props.defaultDate}
            picked={props.picked}
          />
        )}
      </For>
    </div>
    <button type="button" ref={props.addButton} disabled={props.loading} onClick={props.onOpen}>
      Add event
    </button>
    <Show when={props.dialogOpen}>
      <AddEventDialog date={props.selectedDate} />
    </Show>
    <h2>{props.eventsHeading}</h2>
    <Show when={props.hasEvents}>
      <ul role="list" aria-label="Events">
        <For each={props.dayItems} by={(item) => item.id}>
          {(item) => <li>{Reactive.map(item, (now) => now.text)}</li>}
        </For>
      </ul>
    </Show>
    <Show when={props.noEvents}>
      <p>No events</p>
    </Show>
  </section>
))
