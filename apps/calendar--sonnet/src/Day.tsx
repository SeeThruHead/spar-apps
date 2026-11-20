import { Effect, Schema, Stream } from "effect"
import {
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withHandlers,
  withProps,
  withStore,
} from "spar"
import { CalendarStore } from "./CalendarStore.ts"
import {
  boolText,
  countText,
  currentAttr,
  dayLabel,
  daysIn,
  monthKey,
  offsetOf,
  pad2,
  targetDate,
  todayDate,
} from "./domain.ts"

const withHandle = () => Effect.map(Handle.make, (handle) => ({ handle }))

const focusWhenPicked = (props: {
  readonly date: string
  readonly handle: Handle.Handle
  readonly picked: Reactive.Reactive<string>
}) =>
  Stream.runForEach(
    Reactive.map(props.picked, (picked) => picked === props.date).changes,
    (here) => (here ? Handle.focus(props.handle) : Effect.void),
  )

export const DayCell = compose(
  withProps({
    date: Schema.String,
    defaultDate: Schema.String,
    picked: Props.State(Schema.String),
  }),
  withHandle,
  withStore(CalendarStore, (store) => ({ months: store.select.months })),
  withHandlers((props) => {
    const selected = Reactive.map(
      props.picked,
      (picked) => (picked === "" ? props.defaultDate : picked) === props.date,
    )
    const key = props.date.slice(0, 7)

    return {
      day: Number(props.date.slice(8, 10)),
      label: dayLabel(props.date),
      current: currentAttr(props.date === todayDate),
      selectedText: Reactive.map(selected, boolText),
      tabIndexValue: Reactive.map(selected, (isSelected) => (isSelected ? 0 : -1)),
      countLabel: Reactive.map(props.months, (months) =>
        countText((months[key] ?? []).filter((event) => event.date === props.date).length),
      ),
      onPick: UiState.set(props.picked, props.date),
      onKey: (pressed: string) => {
        const target = targetDate(props.date, pressed)

        return target === null ? [] : UiState.set(props.picked, target)
      },
    }
  }),
  withEffect(focusWhenPicked),
)((props) => (
  <div
    role="gridcell"
    ref={props.handle}
    aria-label={props.label}
    aria-selected={props.selectedText}
    tabIndex={props.tabIndexValue}
    {...props.current}
    onClick={props.onPick}
    onKeydown={(event) => props.onKey(event.key)}
  >
    <span>{props.day}</span>
    <span>{props.countLabel}</span>
  </div>
))

export const Week = compose(
  withProps({
    year: Schema.Int,
    month: Schema.Int,
    index: Schema.Int,
    defaultDate: Schema.String,
    picked: Props.State(Schema.String),
  }),
  withHandlers((props) => {
    const offset = offsetOf(props.year, props.month)
    const days = daysIn(props.year, props.month)
    const slot = (column: number) => {
      const day = props.index * 7 + column - offset + 1
      const date =
        day < 1 || day > days ? "" : `${monthKey(props.year, props.month)}-${pad2(day)}`

      return {
        date,
        isDay: Reactive.succeed(date !== ""),
        isBlank: Reactive.succeed(date === ""),
      }
    }

    return {
      c0: slot(0),
      c1: slot(1),
      c2: slot(2),
      c3: slot(3),
      c4: slot(4),
      c5: slot(5),
      c6: slot(6),
    }
  }),
)((props) => (
  <div role="row">
    <Show when={props.c0.isDay}>
      <DayCell date={props.c0.date} defaultDate={props.defaultDate} picked={props.picked} />
    </Show>
    <Show when={props.c0.isBlank}>
      <div role="gridcell" />
    </Show>
    <Show when={props.c1.isDay}>
      <DayCell date={props.c1.date} defaultDate={props.defaultDate} picked={props.picked} />
    </Show>
    <Show when={props.c1.isBlank}>
      <div role="gridcell" />
    </Show>
    <Show when={props.c2.isDay}>
      <DayCell date={props.c2.date} defaultDate={props.defaultDate} picked={props.picked} />
    </Show>
    <Show when={props.c2.isBlank}>
      <div role="gridcell" />
    </Show>
    <Show when={props.c3.isDay}>
      <DayCell date={props.c3.date} defaultDate={props.defaultDate} picked={props.picked} />
    </Show>
    <Show when={props.c3.isBlank}>
      <div role="gridcell" />
    </Show>
    <Show when={props.c4.isDay}>
      <DayCell date={props.c4.date} defaultDate={props.defaultDate} picked={props.picked} />
    </Show>
    <Show when={props.c4.isBlank}>
      <div role="gridcell" />
    </Show>
    <Show when={props.c5.isDay}>
      <DayCell date={props.c5.date} defaultDate={props.defaultDate} picked={props.picked} />
    </Show>
    <Show when={props.c5.isBlank}>
      <div role="gridcell" />
    </Show>
    <Show when={props.c6.isDay}>
      <DayCell date={props.c6.date} defaultDate={props.defaultDate} picked={props.picked} />
    </Show>
    <Show when={props.c6.isBlank}>
      <div role="gridcell" />
    </Show>
  </div>
))
