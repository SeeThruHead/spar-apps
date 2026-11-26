import { Effect, Schema, pipe } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Dialog } from "@spar/ui"
import { For, Handle, Reactive, Router, Show, UiState, View, compose, withProps } from "spar"
import { AddEventForm } from "./AddEvent.tsx"
import {
  TODAY,
  countText,
  dateOf,
  dayTitle,
  daysIn,
  eventsOn,
  initialDay,
  isToday,
  leadingBlanks,
  linesOn,
  paramsOf,
  shifted,
  stepped,
  titleOf,
} from "./calendar.ts"
import type { Line } from "./calendar.ts"
import { MonthEvents } from "./MonthEvents.ts"
import { monthRoute } from "./routes.ts"
import type { CalendarEvent } from "./server/CalendarServer.ts"

const MonthFields = { year: Schema.String, month: Schema.String }

type MonthProps = Schema.Struct<typeof MonthFields>["Type"]

const withMonth = Effect.fnUntraced(function* (props: MonthProps) {
  const router = yield* Router.Router
  const year = Number(props.year)
  const month = Number(props.month)
  const handle = yield* MonthEvents.ask({ year, month })

  const loaded = Reactive.map(
    handle.result,
    (result): ReadonlyArray<CalendarEvent> | null =>
      AsyncResult.match(result, {
        onInitial: () => null,
        onFailure: () => null,
        onSuccess: ({ value }) => value,
      }),
  )
  const loading = Reactive.map(loaded, (all) => all === null)

  const selected = yield* UiState.make("selected", Schema.Int, initialDay(year, month))
  const open = yield* UiState.make("adding", Schema.Boolean, false)
  const shown = yield* Reactive.zip(loaded, selected)

  const leading = leadingBlanks(year, month)
  const days = daysIn(year, month)
  const rowCount = Math.ceil((leading + days) / 7)

  const plain = yield* Effect.forEach(
    Array.from({ length: rowCount * 7 }, (_, position) => position),
    (position) => {
      const day = position - leading + 1
      const inMonth = day >= 1 && day <= days ? day : null
      return Effect.map(Handle.make, (cellHandle) => ({
        key: String(position),
        day: inMonth,
        date: inMonth === null ? "" : dateOf(year, month, inMonth),
        text: inMonth === null ? "" : String(inMonth),
        label: inMonth === null ? "" : dayTitle(year, month, inMonth),
        today: inMonth !== null && isToday(year, month, inMonth),
        handle: cellHandle,
      }))
    },
  )

  const moveTo = (target: number) =>
    Effect.gen(function* () {
      yield* UiState.set(selected, target)
      yield* Effect.forEach(plain.filter((cell) => cell.day === target), (cell) =>
        Handle.focus(cell.handle),
      )
    })

  const keyed = (day: number | null) => (key: string) => {
    const target = day === null ? null : stepped(key, day, days)
    return target === null ? [] : moveTo(target)
  }

  const rows = Array.from({ length: rowCount }, (_, row) => ({
    key: String(row),
    cells: plain.slice(row * 7, row * 7 + 7).map((cell) => ({
      ...cell,
      select: cell.day === null ? [] : moveTo(cell.day),
      onKey: keyed(cell.day),
    })),
  }))

  const dayLines = Reactive.map(
    shown,
    ([all, day]): ReadonlyArray<Line> =>
      all === null ? [] : linesOn(all, dateOf(year, month, day)),
  )
  const hasLines = Reactive.map(dayLines, (lines) => lines.length > 0)
  const hasNone = Reactive.map(
    shown,
    ([all, day]) => all !== null && eventsOn(all, dateOf(year, month, day)).length === 0,
  )
  const heading = Reactive.map(selected, (day) => `Events on ${dayTitle(year, month, day)}`)
  const dayLabel = Reactive.map(selected, (day) => `On ${dayTitle(year, month, day)}`)

  const closed = UiState.set(open, false)
  const dialog = yield* pipe(
    open,
    Reactive.when(
      Dialog(
        { id: "add-event", title: "Add event" },
        View.child(AddEventForm, {
          year,
          month,
          day: selected,
          label: dayLabel,
          onClose: closed,
        }),
      ),
      { onClose: closed },
    ),
  )

  return {
    title: titleOf(year, month),
    previous: router.link(monthRoute, paramsOf(shifted({ year, month }, -1))),
    next: router.link(monthRoute, paramsOf(shifted({ year, month }, 1))),
    today: router.link(monthRoute, paramsOf(TODAY)),
    loading,
    loaded,
    selected,
    rows,
    heading,
    dayLines,
    hasLines,
    hasNone,
    openDialog: UiState.set(open, true),
    dialog,
  }
})

export const MonthPage = compose(
  withProps(MonthFields),
  withMonth,
)((props) => (
  <section class="month">
    <h1>{props.title}</h1>
    <nav>
      <a href={props.previous.href} onClick={props.previous.onClick}>
        Previous month
      </a>{" "}
      <a href={props.next.href} onClick={props.next.onClick}>
        Next month
      </a>{" "}
      <a href={props.today.href} onClick={props.today.onClick}>
        Today
      </a>
    </nav>
    <Show when={props.loading}>
      <p role="status">Loading events</p>
    </Show>
    <table role="grid" aria-label={props.title}>
      <tbody>
        <tr role="row">
          <th role="columnheader">Mon</th>
          <th role="columnheader">Tue</th>
          <th role="columnheader">Wed</th>
          <th role="columnheader">Thu</th>
          <th role="columnheader">Fri</th>
          <th role="columnheader">Sat</th>
          <th role="columnheader">Sun</th>
        </tr>
        <For each={props.rows} by={(row) => row.key}>
          {(_row, rowKey) => {
            const cells = props.rows[Number(rowKey)]!.cells
            return (
              <tr role="row">
                <For each={cells} by={(cell) => cell.key}>
                  {(_cell, cellKey) => {
                    const cell = cells.find((item) => item.key === cellKey)!
                    return (
                      <td
                        role="gridcell"
                        aria-label={cell.label}
                        aria-selected={Reactive.map(props.selected, (day) => day === cell.day)}
                        tabIndex={Reactive.map(props.selected, (day) =>
                          day === cell.day ? 0 : -1,
                        )}
                        {...(cell.today ? { "aria-current": "date" } : {})}
                        ref={cell.handle}
                        onClick={cell.select}
                        onKeydown={(event) => cell.onKey(event.key)}
                      >
                        <span>{cell.text}</span>{" "}
                        <span>{Reactive.map(props.loaded, (all) => countText(all, cell.date))}</span>
                      </td>
                    )
                  }}
                </For>
              </tr>
            )
          }}
        </For>
      </tbody>
    </table>
    <button type="button" disabled={props.loading} onClick={props.openDialog}>
      Add event
    </button>
    <h2>{props.heading}</h2>
    <Show when={props.hasLines}>
      <ul role="list" aria-label="Events">
        <For each={props.dayLines} by={(line) => line.key}>
          {(line) => <li>{Reactive.map(line, (now) => now.text)}</li>}
        </For>
      </ul>
    </Show>
    <Show when={props.hasNone}>
      <p>No events</p>
    </Show>
    {props.dialog}
  </section>
))
