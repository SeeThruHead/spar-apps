import { Effect, Schema } from "effect"
import { For, Handle, Reactive, Router, Show, View, compose, withProps } from "spar"
import { AddEvent } from "./AddEvent.tsx"
import { CalendarStore } from "./CalendarStore.ts"
import { EventsQuery } from "./EventsQuery.ts"
import {
  MONTH_NAMES,
  TODAY,
  dayAt,
  isoDate,
  itemsOf,
  labelOf,
  leadingBlanks,
  daysIn,
  monthKey,
  moveDay,
  shiftMonth,
  shownEvents,
  weeksOf,
  type Cell,
  type Week,
} from "./model.ts"
import { TODAY_PARAMS, monthRoute } from "./routes.ts"

// Six rows of seven slots is the most a month can need.
const SLOTS = 42

const cellsOf = (week: Reactive.Reactive<Week>): Reactive.Reactive<ReadonlyArray<Cell>> =>
  Reactive.map(week, (now) => now.cells)

const withMonth = (props: { readonly year: string; readonly month: string }) =>
  Effect.gen(function* () {
    const year = Number(props.year)
    const month = Number(props.month)
    const lead = leadingBlanks(year, month)
    const days = daysIn(year, month)

    const store = yield* Effect.service(CalendarStore)
    const router = yield* Effect.service(Router.Router)
    const events = yield* EventsQuery.ask({ year, month })
    const handles = yield* Effect.all(Array.from({ length: SLOTS }, () => Handle.make))
    const spare = yield* Handle.make
    const handleOf = (index: number) => handles[index] ?? spare

    const start = TODAY.startsWith(monthKey(year, month)) ? TODAY : isoDate(year, month, 1)
    yield* store.commands.dayChosen(start)
    yield* store.commands.dialogClosed()

    const choose = (day: number) =>
      Effect.andThen(
        store.commands.dayChosen(isoDate(year, month, day)),
        Handle.focus(handleOf(day + lead - 1)),
      )

    const onPick = (index: number) => {
      const day = dayAt(year, month, index)
      return day === null ? Effect.void : choose(day)
    }

    const onKey = (index: number) => (event: KeyboardEvent) => {
      const day = dayAt(year, month, index)
      const target = day === null ? null : moveDay(day, event.key, days)
      return target === null ? Effect.void : choose(target)
    }

    const loading = Reactive.map(events.status, (status) => status !== "loaded")
    const shown = yield* Reactive.zip(events.value, store.select.added)
    const merged = Reactive.map(shown, ([loaded, added]) => shownEvents(year, month, loaded, added))
    const view = yield* Reactive.zip(merged, store.select.selected)

    const weeks = Reactive.map(view, ([all, selected]) => weeksOf(year, month, all, selected))
    const items = Reactive.map(view, ([all, selected]) => itemsOf(all, selected))
    const hasItems = Reactive.map(items, (list) => list.length > 0)
    const noEvents = Reactive.map(
      view,
      ([all, selected]) => all !== null && itemsOf(all, selected).length === 0,
    )
    const heading = Reactive.map(
      store.select.selected,
      (selected) => `Events on ${labelOf(selected)}`,
    )

    const previous = router.link(monthRoute, shiftMonth(year, month, -1))
    const next = router.link(monthRoute, shiftMonth(year, month, 1))
    const today = router.link(monthRoute, TODAY_PARAMS)

    const add = yield* View.child(AddEvent, { loading })

    return {
      title: `${MONTH_NAMES[month - 1] ?? ""} ${year}`,
      previous,
      next,
      today,
      loading,
      weeks,
      items,
      hasItems,
      noEvents,
      heading,
      add,
      handleOf,
      cellsOf,
      onPick,
      onKey,
    }
  })

export const MonthPage = compose(
  withProps({ year: Schema.String, month: Schema.String }),
  withMonth,
)((props) => (
  <section class="month">
    <h1>{props.title}</h1>
    <p class="links">
      <a href={props.previous.href} onClick={props.previous.onClick}>
        Previous month
      </a>{" "}
      <a href={props.next.href} onClick={props.next.onClick}>
        Next month
      </a>{" "}
      <a href={props.today.href} onClick={props.today.onClick}>
        Today
      </a>
    </p>
    <Show when={props.loading}>
      <p role="status">Loading events</p>
    </Show>
    <div role="grid" aria-label={props.title} class="grid">
      <div role="row">
        <div role="columnheader">Mon</div>
        <div role="columnheader">Tue</div>
        <div role="columnheader">Wed</div>
        <div role="columnheader">Thu</div>
        <div role="columnheader">Fri</div>
        <div role="columnheader">Sat</div>
        <div role="columnheader">Sun</div>
      </div>
      <For each={props.weeks} by={(week) => week.key}>
        {(week) => (
          <div role="row">
            <For each={props.cellsOf(week)} by={(cell) => cell.key}>
              {(cell, key) => (
                <div
                  role="gridcell"
                  aria-label={Reactive.map(cell, (now) => now.label)}
                  aria-selected={Reactive.map(cell, (now) => (now.selected ? "true" : "false"))}
                  aria-current={Reactive.map(cell, (now) => (now.current ? "date" : undefined))}
                  tabIndex={Reactive.map(cell, (now) => (now.selected ? 0 : -1))}
                  ref={props.handleOf(Number(key))}
                  onClick={props.onPick(Number(key))}
                  onKeydown={props.onKey(Number(key))}
                >
                  {Reactive.map(cell, (now) => now.text)}
                </div>
              )}
            </For>
          </div>
        )}
      </For>
    </div>
    {props.add}
    <h2>{props.heading}</h2>
    <Show when={props.hasItems}>
      <ul role="list" aria-label="Events">
        <For each={props.items} by={(item) => item.key}>
          {(item) => <li>{Reactive.map(item, (now) => now.text)}</li>}
        </For>
      </ul>
    </Show>
    <Show when={props.noEvents}>
      <p>No events</p>
    </Show>
  </section>
))
