import { Effect, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import { For, Handle, Reactive, Router, Show, UiState, compose, withKey, withProps } from "spar"
import { AddEventDialog } from "./AddEventDialog.tsx"
import { CalendarQuery } from "./CalendarQuery.ts"
import { calendarToday } from "./model.ts"
import type { CalendarEvent } from "./model.ts"
import { monthRoute } from "./routes.ts"

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

const pad = (value: number): string => String(value).padStart(2, "0")

const monthName = (month: number): string => MONTHS[month - 1] ?? ""

const daysIn = (year: number, month: number): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

const leadingBlanks = (year: number, month: number): number =>
  (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7

const isoDate = (year: string, month: string, day: number): string =>
  `${year}-${month}-${pad(day)}`

const countText = (list: ReadonlyArray<CalendarEvent> | null, date: string): string => {
  const count = list === null ? 0 : list.filter((event) => event.date === date).length
  return count === 0 ? "" : ` ${count === 1 ? "1 event" : `${count} events`}`
}

type EventRow = { readonly key: string; readonly label: string }

const rowsOn = (list: ReadonlyArray<CalendarEvent> | null, date: string): ReadonlyArray<EventRow> =>
  list === null
    ? []
    : list
        .filter((event) => event.date === date)
        .sort((a, b) => a.time.localeCompare(b.time))
        .map((event, index) => ({ key: String(index), label: `${event.time} ${event.title}` }))

const pageFields = { year: Schema.String, month: Schema.String }

type PageProps = Schema.Struct<typeof pageFields>["Type"]

const withMonth = Effect.fnUntraced(function* (props: PageProps) {
  const router = yield* Router.Router
  const year = Number(props.year)
  const month = Number(props.month)
  const title = `${monthName(month)} ${props.year}`

  const events = yield* CalendarQuery.ask({ year, month })
  const monthList = Reactive.map(events.result, (result) =>
    AsyncResult.match(result, {
      onInitial: (): ReadonlyArray<CalendarEvent> | null => null,
      onFailure: (): ReadonlyArray<CalendarEvent> | null => [],
      onSuccess: ({ value }): ReadonlyArray<CalendarEvent> | null => value,
    }),
  )
  const loaded = Reactive.map(monthList, (list) => list !== null)
  const loading = Reactive.map(loaded, (ready) => !ready)

  const selected = yield* UiState.make(
    "day",
    Schema.Int,
    year === calendarToday.year && month === calendarToday.month ? calendarToday.day : 1,
  )
  const adding = yield* UiState.make("adding", Schema.Boolean, false)
  const addButton = yield* Handle.make

  const leading = leadingBlanks(year, month)
  const lastDay = daysIn(year, month)
  const rows = Math.ceil((leading + lastDay) / 7)
  const handles = yield* Effect.forEach(
    Array.from({ length: rows * 7 }, (_, index) => index),
    () => Handle.make,
  )
  const spare = yield* Handle.make
  const handleAt = (index: number) => handles[index] ?? spare

  const dayOf = (index: number): number => {
    const day = index - leading + 1
    return day < 1 || day > lastDay ? 0 : day
  }
  const dateOf = (day: number): string => isoDate(props.year, props.month, day)

  const choose = (next: number) =>
    Effect.gen(function* () {
      const open = yield* adding.get
      if (open || next < 1 || next > lastDay) return
      yield* UiState.set(selected, next)
      yield* Handle.focus(handleAt(leading + next - 1))
    })

  const moveBy = (change: number) =>
    Effect.flatMap(selected.get, (current) => choose(current + change))

  const cellAt = (index: number) => {
    const day = dayOf(index)
    return {
      day,
      today: year === calendarToday.year && month === calendarToday.month && day === calendarToday.day,
      label: day === 0 ? "" : String(day),
      name: `${day} ${monthName(month)} ${props.year}`,
      count: Reactive.map(monthList, (list) => countText(list, dateOf(day))),
      selected: Reactive.map(selected, (now) => (now === day ? "true" : "false")),
      tabIndex: Reactive.map(selected, (now) => (now === day ? 0 : -1)),
      handle: handleAt(index),
      pick: day === 0 ? Effect.void : choose(day),
    }
  }

  const shown = yield* Reactive.zip(monthList, selected)
  const dayEvents = Reactive.map(shown, ([list, now]) => rowsOn(list, dateOf(now)))
  const hasEvents = Reactive.map(dayEvents, (entries) => entries.length > 0)
  const noEvents = Reactive.map(dayEvents, (entries) => entries.length === 0)

  const shifted = (by: number) => {
    const index = year * 12 + (month - 1) + by
    return { year: String(Math.floor(index / 12)), month: pad((index % 12) + 1) }
  }

  const openAdd = UiState.set(adding, true)
  const closeAdd = Effect.gen(function* () {
    yield* UiState.set(adding, false)
    yield* Handle.focus(addButton)
  })

  return {
    title,
    loading,
    loaded,
    addButton,
    prevLink: router.link(monthRoute, shifted(-1)),
    nextLink: router.link(monthRoute, shifted(1)),
    todayLink: router.link(monthRoute, { year: "2026", month: "11" }),
    weeks: Array.from({ length: rows }, (_, week) => week),
    cellsOf: (week: number) => Array.from({ length: 7 }, (_, column) => week * 7 + column),
    cellAt,
    keys: {
      right: moveBy(1),
      left: moveBy(-1),
      down: moveBy(7),
      up: moveBy(-7),
      first: choose(1),
      last: choose(lastDay),
    },
    openAdd,
    closeAdd,
    adding,
    selectedHeading: Reactive.map(selected, (now) => `Events on ${now} ${monthName(month)} ${props.year}`),
    dialogHeading: Reactive.map(selected, (now) => `On ${now} ${monthName(month)} ${props.year}`),
    selectedDate: Reactive.map(selected, (now) => dateOf(now)),
    dayEvents,
    hasEvents,
    noEvents,
  }
})

export const MonthPage = compose(
  withProps(pageFields),
  withMonth,
  withKey("ArrowRight", (props) => props.keys.right),
  withKey("ArrowLeft", (props) => props.keys.left),
  withKey("ArrowDown", (props) => props.keys.down),
  withKey("ArrowUp", (props) => props.keys.up),
  withKey("Home", (props) => props.keys.first),
  withKey("End", (props) => props.keys.last),
)((props) => (
  <section class="month">
    <h1>{props.title}</h1>
    <p class="month-links">
      <a href={props.prevLink.href} onClick={props.prevLink.onClick}>
        Previous month
      </a>{" "}
      <a href={props.nextLink.href} onClick={props.nextLink.onClick}>
        Next month
      </a>{" "}
      <a href={props.todayLink.href} onClick={props.todayLink.onClick}>
        Today
      </a>
    </p>
    <Show when={props.loading}>
      <p role="status">Loading events</p>
    </Show>
    <div role="grid" aria-label={props.title}>
      <div role="row">
        <div role="columnheader">Mon</div>
        <div role="columnheader">Tue</div>
        <div role="columnheader">Wed</div>
        <div role="columnheader">Thu</div>
        <div role="columnheader">Fri</div>
        <div role="columnheader">Sat</div>
        <div role="columnheader">Sun</div>
      </div>
      <For each={props.weeks} by={(week) => week}>
        {(_week, week) => (
          <div role="row">
            <For each={props.cellsOf(week)} by={(index) => index}>
              {(_cell, index) => (
                <div
                  role="gridcell"
                  class="day"
                  ref={props.cellAt(index).handle}
                  tabIndex={props.cellAt(index).tabIndex}
                  aria-selected={props.cellAt(index).selected}
                  onClick={props.cellAt(index).pick}
                  {...(props.cellAt(index).day === 0
                    ? {}
                    : { "aria-label": props.cellAt(index).name })}
                  {...(props.cellAt(index).today ? { "aria-current": "date" } : {})}
                >
                  {props.cellAt(index).label}
                  {props.cellAt(index).count}
                </div>
              )}
            </For>
          </div>
        )}
      </For>
    </div>
    <button type="button" disabled={props.loading} ref={props.addButton} onClick={props.openAdd}>
      Add event
    </button>
    <h2>{props.selectedHeading}</h2>
    <Show when={props.loaded}>
      <div>
        <Show when={props.hasEvents}>
          <ul role="list" aria-label="Events">
            <For each={props.dayEvents} by={(row) => row.key}>
              {(row) => <li>{Reactive.map(row, (now) => now.label)}</li>}
            </For>
          </ul>
        </Show>
        <Show when={props.noEvents}>
          <p>No events</p>
        </Show>
      </div>
    </Show>
    <Show when={props.adding}>
      <AddEventDialog
        date={props.selectedDate}
        heading={props.dialogHeading}
        onClose={props.closeAdd}
      />
    </Show>
  </section>
))
