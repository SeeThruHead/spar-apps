import { Effect, Schema, pipe } from "effect"
import { AsyncResult } from "effect/reactivity"
import { Dialog } from "@spar/ui"
import {
  For,
  Reactive,
  Router,
  Show,
  UiState,
  View,
  compose,
  withEffectProps,
  withProps,
  withQuery,
} from "spar"
import { DayCell } from "./DayCell.tsx"
import { EventForm } from "./EventForm.tsx"
import {
  eventsOn,
  isoDate,
  labelOfDate,
  monthLabel,
  shiftMonth,
  today,
  twoDigits,
  weeksOf,
} from "./calendar.ts"
import { MonthEvents } from "./MonthEvents.ts"
import { monthRoute } from "./routes.ts"

const withMonth = (props: { readonly year: string; readonly month: string }) =>
  Effect.gen(function* () {
    const router = yield* Router.Router
    const year = Number(props.year)
    const month = Number(props.month)
    const linkTo = (by: number) => {
      const next = shiftMonth(year, month, by)
      return router.link(monthRoute, { year: String(next.year), month: twoDigits(next.month) })
    }
    return {
      key: `${props.year}-${props.month}`,
      title: monthLabel(year, month),
      prev: linkTo(-1),
      next: linkTo(1),
      today: router.link(monthRoute, { year: String(today.year), month: twoDigits(today.month) }),
      weeks: weeksOf(year, month),
      initialDay: year === today.year && month === today.month ? today.day : 1,
      dateOf: (day: number) => isoDate(year, month, day),
    }
  })

export const MonthPage = compose(
  withProps({ year: Schema.String, month: Schema.String }),
  withMonth,
  withQuery("events", MonthEvents, (props) => props.key),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const selected = yield* UiState.make("selected", Schema.Int, props.initialDay)
      const tick = yield* UiState.make("tick", Schema.Int, 0)
      const adding = yield* UiState.make("adding", Schema.Boolean, false)
      const onClose = UiState.set(adding, false)

      const loaded = Reactive.map(props.events.result, (result) =>
        AsyncResult.match(result, {
          onInitial: () => null,
          onFailure: () => [],
          onSuccess: ({ value }) => value,
        }),
      )
      const pair = yield* Reactive.zip(loaded, selected)
      const dayRows = Reactive.map(pair, ([list, day]) =>
        list === null
          ? []
          : eventsOn(list, props.dateOf(day)).map((entry, index) => ({
              key: String(index),
              text: `${entry.time} ${entry.title}`,
            })),
      )

      const dialog = yield* pipe(
        adding,
        Reactive.when(
          Dialog(
            { id: "add-event", title: "Add event" },
            View.child(EventForm, {
              date: Reactive.map(selected, props.dateOf),
              monthKey: props.key,
              onClose,
            }),
          ),
          { onClose },
        ),
      )

      return {
        selected,
        tick,
        loaded,
        loading: Reactive.map(loaded, (list) => list === null),
        dayRows,
        hasEvents: Reactive.map(dayRows, (rows) => rows.length > 0),
        noEvents: Reactive.map(
          pair,
          ([list, day]) => list !== null && eventsOn(list, props.dateOf(day)).length === 0,
        ),
        heading: Reactive.map(selected, (day) => `Events on ${labelOfDate(props.dateOf(day))}`),
        onAdd: UiState.set(adding, true),
        dialog,
      }
    }),
  ),
)((props) => (
  <section class="month">
    <h1>{props.title}</h1>
    <nav class="month-nav">
      <a href={props.prev.href} onClick={props.prev.onClick}>
        Previous month
      </a>
      <a href={props.next.href} onClick={props.next.onClick}>
        Next month
      </a>
      <a href={props.today.href} onClick={props.today.onClick}>
        Today
      </a>
    </nav>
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
      <For each={props.weeks} by={(week) => week.key}>
        {(week) => (
          <div role="row">
            <DayCell
              slot={Reactive.map(week, (now) => now.s0)}
              selected={props.selected}
              tick={props.tick}
              events={props.loaded}
            />
            <DayCell
              slot={Reactive.map(week, (now) => now.s1)}
              selected={props.selected}
              tick={props.tick}
              events={props.loaded}
            />
            <DayCell
              slot={Reactive.map(week, (now) => now.s2)}
              selected={props.selected}
              tick={props.tick}
              events={props.loaded}
            />
            <DayCell
              slot={Reactive.map(week, (now) => now.s3)}
              selected={props.selected}
              tick={props.tick}
              events={props.loaded}
            />
            <DayCell
              slot={Reactive.map(week, (now) => now.s4)}
              selected={props.selected}
              tick={props.tick}
              events={props.loaded}
            />
            <DayCell
              slot={Reactive.map(week, (now) => now.s5)}
              selected={props.selected}
              tick={props.tick}
              events={props.loaded}
            />
            <DayCell
              slot={Reactive.map(week, (now) => now.s6)}
              selected={props.selected}
              tick={props.tick}
              events={props.loaded}
            />
          </div>
        )}
      </For>
    </div>
    <button type="button" disabled={props.loading} onClick={props.onAdd}>
      Add event
    </button>
    <h2>{props.heading}</h2>
    <Show when={props.hasEvents}>
      <ul role="list" aria-label="Events">
        <For each={props.dayRows} by={(row) => row.key}>
          {(row) => <li>{Reactive.map(row, (now) => now.text)}</li>}
        </For>
      </ul>
    </Show>
    <Show when={props.noEvents}>
      <p>No events</p>
    </Show>
    {props.dialog}
  </section>
))
