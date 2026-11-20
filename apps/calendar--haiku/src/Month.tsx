import { Effect, Schema, Stream } from "effect"
import {
  Events,
  For,
  Form,
  Handle,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withKey,
  withProps,
  withQuery,
  withStore,
} from "spar"
import { SubmitButton, TextField } from "@spar/ui"
import { CalendarStore, type SaveInput } from "./CalendarStore.ts"
import { MonthEvents } from "./MonthEvents.ts"
import {
  type CalendarEvent,
  TODAY,
  daysIn,
  dayOfSlot,
  isoDate,
  labelOfIso,
  leadingBlanks,
  monthName,
  paramsOf,
  shiftMonth,
} from "./model.ts"
import { monthRoute, todayParams } from "./routes.ts"

type Item = { readonly id: string; readonly time: string; readonly title: string }

const itemsOn = (all: ReadonlyArray<CalendarEvent>, date: string): ReadonlyArray<Item> =>
  all
    .filter((event) => event.date === date)
    .sort((first, second) => (first.time < second.time ? -1 : first.time > second.time ? 1 : 0))
    .map((event, index) => ({ id: String(index), time: event.time, title: event.title }))

const countText = (all: ReadonlyArray<CalendarEvent> | null, date: string): string => {
  const count = all === null ? 0 : all.filter((event) => event.date === date).length
  return count === 0 ? "" : count === 1 ? "1 event" : `${count} events`
}

const rowsOf = (year: number, month: number): ReadonlyArray<number> =>
  Array.from(
    { length: Math.ceil((leadingBlanks(year, month) + daysIn(year, month)) / 7) },
    (_, row) => row,
  )

const slotsOfRow = (row: number): ReadonlyArray<number> =>
  Array.from({ length: 7 }, (_, column) => row * 7 + column)

const targetOf = (last: number, day: number, key: string): number | null => {
  const candidate =
    key === "ArrowRight"
      ? day + 1
      : key === "ArrowLeft"
        ? day - 1
        : key === "ArrowDown"
          ? day + 7
          : key === "ArrowUp"
            ? day - 7
            : key === "Home"
              ? 1
              : key === "End"
                ? last
                : 0
  return day >= 1 && candidate >= 1 && candidate <= last ? candidate : null
}

const currentAttributes = (today: boolean): { readonly "aria-current"?: "date" } =>
  today ? { "aria-current": "date" } : {}

const MoveInput = Schema.Struct({
  day: Schema.Int,
  key: Schema.String,
})

const withHandle = () => Effect.map(Handle.make, (handle) => ({ handle }))

const DayCell = compose(
  withProps({
    day: Schema.Int,
    label: Schema.String,
    today: Schema.Boolean,
    selected: Props.Reactive(Schema.Int),
    count: Props.Reactive(Schema.String),
    onPick: Props.Callback(Schema.Int),
    onMove: Props.Callback(MoveInput),
  }),
  withHandle,
  withEffect((props) =>
    Stream.runForEach(Stream.drop(props.selected.changes, 1), (picked) =>
      picked === props.day ? Handle.focus(props.handle) : Effect.void,
    ),
  ),
  withHandlers((props) => ({
    onSelect: [props.onPick(props.day), Handle.focus(props.handle)],
  })),
)((props) => (
  <div
    role="gridcell"
    aria-label={props.label}
    aria-selected={Reactive.map(props.selected, (picked) => (picked === props.day ? "true" : "false"))}
    tabIndex={Reactive.map(props.selected, (picked) => (picked === props.day ? 0 : -1))}
    {...currentAttributes(props.today)}
    ref={props.handle}
    onClick={props.onSelect}
    onKeydown={(event) => props.onMove({ day: props.day, key: event.key })}
  >
    <span>{props.day === 0 ? "" : props.day}</span> <span>{props.count}</span>
  </div>
))

const Draft = Schema.Struct({
  title: Schema.String.check(
    Schema.makeFilter((title) => title.trim().length > 0 || "Title is required"),
  ),
  time: Schema.String.check(
    Schema.makeFilter((time) => /^([01]\d|2[0-3]):[0-5]\d$/.test(time) || "Time must be HH:MM"),
  ),
})

const withDialogHandle = () => Effect.map(Handle.make, (dialog) => ({ dialog }))

const withSave = (props: { readonly onSave: (input: SaveInput) => Effect.Effect<void> }) =>
  Effect.map(Form.make(Draft, { title: "", time: "" }), (form) => ({
    title: form.field("title"),
    time: form.field("time"),
    onSubmit: form.submit(({ title, time }) => props.onSave({ title: title.trim(), time })),
  }))

export const AddEventDialog = compose(
  withProps({ addButton: Props.Handle }),
  withDialogHandle,
  withEffect((props) => Handle.focus(props.dialog)),
  withEffect((props) => Effect.ensuring(Effect.never, Handle.focus(props.addButton))),
  withStore(CalendarStore, (store) => ({
    dialogDate: store.select.dialogDate,
    saving: store.select.saving,
    onClose: store.commands.dialogClosed(),
    onSave: store.commands.saveRequested,
  })),
  withSave,
  withKey("Escape", (props) => props.onClose),
)((props) => (
  <section role="dialog" aria-label="Add event" ref={props.dialog} tabIndex={-1}>
    <p>
      {Reactive.map(props.dialogDate, (date) => (date === null ? "" : `On ${labelOfIso(date)}`))}
    </p>
    <form onSubmit={Events.prevent(props.onSubmit)}>
      <TextField
        id="event-title"
        label="Title"
        hint="What the event is called"
        type="text"
        field={props.title}
      />
      <TextField
        id="event-time"
        label="Time"
        hint="24-hour clock, for example 07:05"
        type="text"
        field={props.time}
      />
      <SubmitButton label="Save" busy={props.saving} />
    </form>
    <button type="button" onClick={props.onClose}>
      Cancel
    </button>
  </section>
))

const withMonth = (props: { readonly year: string; readonly month: string }) => {
  const shownYear = Number(props.year)
  const shownMonth = Number(props.month)
  return Effect.succeed({
    shownYear,
    shownMonth,
    title: `${monthName(shownMonth)} ${shownYear}`,
    initialDay: shownYear === TODAY.year && shownMonth === TODAY.month ? TODAY.day : 1,
    rows: rowsOf(shownYear, shownMonth),
    slotsOf: slotsOfRow,
    dayAt: (slot: number) => dayOfSlot(shownYear, shownMonth, slot),
    labelOf: (day: number) => (day === 0 ? "" : `${day} ${monthName(shownMonth)} ${shownYear}`),
    isToday: (day: number) =>
      day !== 0 && shownYear === TODAY.year && shownMonth === TODAY.month && day === TODAY.day,
  })
}

const withSelected = (props: { readonly initialDay: number }) =>
  Effect.map(UiState.make("selected", Schema.Int, props.initialDay), (selected) => ({ selected }))

const withLinks = (props: { readonly shownYear: number; readonly shownMonth: number }) =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    previous: router.link(monthRoute, paramsOf(shiftMonth(props.shownYear, props.shownMonth, -1))),
    next: router.link(monthRoute, paramsOf(shiftMonth(props.shownYear, props.shownMonth, 1))),
    today: router.link(monthRoute, todayParams),
  }))

export const MonthPage = compose(
  withProps({ year: Schema.String, month: Schema.String }),
  withMonth,
  withSelected,
  withQuery("events", MonthEvents, (props) => ({
    year: props.shownYear,
    month: props.shownMonth,
  })),
  withStore(CalendarStore, (store) => ({
    dialogOpen: store.select.dialogOpen,
    onOpen: store.commands.dialogOpened,
  })),
  withLinks,
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const addButton = yield* Handle.make
      const pairs = yield* Reactive.zip(props.events.value, props.selected)
      const items = Reactive.map(pairs, ([all, day]) =>
        all === null ? null : itemsOn(all, isoDate(props.shownYear, props.shownMonth, day)),
      )
      return {
        addButton,
        loading: Reactive.map(
          props.events.status,
          (status) => status === "loading" || status === "waiting",
        ),
        dayItems: Reactive.map(items, (list) => list ?? []),
        hasEvents: Reactive.map(items, (list) => list !== null && list.length > 0),
        noEvents: Reactive.map(items, (list) => list !== null && list.length === 0),
        countOf: (day: number) =>
          Reactive.map(props.events.value, (all) =>
            countText(all, isoDate(props.shownYear, props.shownMonth, day)),
          ),
      }
    }),
  ),
  withHandlers((props) => ({
    openDialog: Effect.flatMap(props.selected.get, (day) =>
      props.onOpen(isoDate(props.shownYear, props.shownMonth, day)),
    ),
    pick: (day: number) => (day === 0 ? Effect.void : UiState.set(props.selected, day)),
    move: (input: { readonly day: number; readonly key: string }) => {
      const target = targetOf(daysIn(props.shownYear, props.shownMonth), input.day, input.key)
      return target === null ? Effect.void : UiState.set(props.selected, target)
    },
  })),
)((props) => (
  <main class="calendar">
    <h1>{props.title}</h1>
    <nav class="month-nav">
      <a href={props.previous.href} onClick={props.previous.onClick}>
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
      <For each={props.rows} by={(row) => String(row)}>
        {(_row, rowKey) => (
          <div role="row">
            <For each={props.slotsOf(Number(rowKey))} by={(slot) => String(slot)}>
              {(_slot, slotKey) => (
                <DayCell
                  day={props.dayAt(Number(slotKey))}
                  label={props.labelOf(props.dayAt(Number(slotKey)))}
                  today={props.isToday(props.dayAt(Number(slotKey)))}
                  count={props.countOf(props.dayAt(Number(slotKey)))}
                  selected={props.selected}
                  onPick={props.pick}
                  onMove={props.move}
                />
              )}
            </For>
          </div>
        )}
      </For>
    </div>
    <button type="button" ref={props.addButton} disabled={props.loading} onClick={props.openDialog}>
      Add event
    </button>
    <h2>{Reactive.map(props.selected, (day) => `Events on ${props.labelOf(day)}`)}</h2>
    <Show when={props.hasEvents}>
      <ul role="list" aria-label="Events">
        <For each={props.dayItems} by={(item) => item.id}>
          {(item) => <li>{Reactive.map(item, (now) => `${now.time} ${now.title}`)}</li>}
        </For>
      </ul>
    </Show>
    <Show when={props.noEvents}>
      <p>No events</p>
    </Show>
    <Show when={props.dialogOpen}>
      <AddEventDialog addButton={props.addButton} />
    </Show>
  </main>
))
