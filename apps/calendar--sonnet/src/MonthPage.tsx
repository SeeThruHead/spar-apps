import { Effect, Schema, Stream, pipe } from "effect"
import {
  For,
  Handle,
  Reactive,
  Router,
  Show,
  UiState,
  View,
  compose,
  withEffect,
  withHandlers,
  withProps,
  withQuery,
  withStore,
  withUiState,
} from "spar"
import { AddDialog } from "./AddDialog.tsx"
import { AddedStore, MonthQuery } from "./data.ts"
import {
  eventsOn,
  initialDay,
  isoOf,
  mergeEvents,
  monthName,
  neighbour,
  validMonth,
  weekCount,
} from "./dates.ts"
import { GridRow } from "./GridRow.tsx"
import type { CalEvent } from "./model.ts"
import { NotFoundForMonth } from "./NotFound.tsx"
import { monthRoute, todayParams } from "./routes.ts"

type Shown = { readonly year: string; readonly month: string }

const withSelected = (props: Shown) =>
  Effect.map(
    UiState.make("selected", Schema.Int, initialDay(Number(props.year), Number(props.month))),
    (selected) => ({ selected }),
  )

const withAddButton = () => Effect.map(Handle.make, (addButton) => ({ addButton }))

const withLinks = (props: Shown) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    previous: router.link(
      monthRoute,
      neighbour(Number(props.year), Number(props.month), -1),
    ),
    next: router.link(monthRoute, neighbour(Number(props.year), Number(props.month), 1)),
    today: router.link(monthRoute, todayParams),
  }))

const withDerived = Effect.fnUntraced(function* (
  props: Shown & {
    readonly events: { readonly value: Reactive.Reactive<ReadonlyArray<CalEvent> | null> }
    readonly added: Reactive.Reactive<ReadonlyArray<CalEvent>>
    readonly selected: Reactive.Reactive<number>
  },
) {
  const year = Number(props.year)
  const month = Number(props.month)
  const both = yield* Reactive.zip(props.events.value, props.added)
  const monthEvents = Reactive.map(both, ([loaded, added]) =>
    mergeEvents(year, month, loaded, added),
  )
  const picked = yield* Reactive.zip(monthEvents, props.selected)
  const dayEvents = Reactive.map(picked, ([all, day]) => eventsOn(all, isoOf(year, month, day)))
  const loading = Reactive.map(props.events.value, (loaded) => loaded === null)
  const state = yield* Reactive.zip(loading, dayEvents)

  return {
    monthEvents,
    dayEvents,
    loading,
    hasEvents: Reactive.map(state, ([isLoading, list]) => !isLoading && list.length > 0),
    noEvents: Reactive.map(state, ([isLoading, list]) => !isLoading && list.length === 0),
  }
})

const MonthPageBase = compose(
  withProps({ year: Schema.String, month: Schema.String }),
  withQuery("events", MonthQuery, (props) => ({
    year: Number(props.year),
    month: Number(props.month),
  })),
  withStore(AddedStore, (store) => ({ added: store.select.added })),
  withSelected,
  withUiState("open", Schema.Boolean, false),
  withAddButton,
  withLinks,
  withDerived,
  withHandlers((props) => ({
    yearNumber: Number(props.year),
    monthNumber: Number(props.month),
    title: `${monthName(Number(props.month))} ${Number(props.year)}`,
    weeks: Array.from({ length: weekCount(Number(props.year), Number(props.month)) }, (_, i) => i),
    heading: Reactive.map(
      props.selected,
      (day) => `Events on ${day} ${monthName(Number(props.month))} ${Number(props.year)}`,
    ),
    dayLabel: Reactive.map(
      props.selected,
      (day) => `${day} ${monthName(Number(props.month))} ${Number(props.year)}`,
    ),
    dateIso: Reactive.map(props.selected, (day) =>
      isoOf(Number(props.year), Number(props.month), day),
    ),
    onOpen: UiState.set(props.open, true),
    onClose: UiState.set(props.open, false),
  })),
  withEffect(
    (props: { readonly open: Reactive.Reactive<boolean>; readonly addButton: Handle.Handle }) =>
      Stream.runForEach(
        Stream.filter(Stream.drop(props.open.changes, 1), (open) => !open),
        () => Handle.focus(props.addButton),
      ),
  ),
)((props) => (
  <main class="month">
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
      <For each={props.weeks} by={(week) => String(week)}>
        {(_week, key) => (
          <GridRow
            week={Number(key)}
            year={props.yearNumber}
            month={props.monthNumber}
            selected={props.selected}
            events={props.monthEvents}
            onSelect={(day) => UiState.set(props.selected, day)}
          />
        )}
      </For>
    </div>
    <button type="button" ref={props.addButton} disabled={props.loading} onClick={props.onOpen}>
      Add event
    </button>
    <section>
      <h2>{props.heading}</h2>
      <Show when={props.hasEvents}>
        <ul role="list" aria-label="Events">
          <For each={props.dayEvents} by={(event) => String(event.id)}>
            {(event) => <li>{Reactive.map(event, (now) => `${now.time} ${now.title}`)}</li>}
          </For>
        </ul>
      </Show>
      <Show when={props.noEvents}>
        <p>No events</p>
      </Show>
    </section>
    <Show when={props.open}>
      <AddDialog date={props.dateIso} label={props.dayLabel} onClose={props.onClose} />
    </Show>
  </main>
))

export const MonthPage = pipe(
  MonthPageBase,
  View.branch((props) => !validMonth(props.year, props.month), NotFoundForMonth),
)
