import { Effect, Schema, Stream } from "effect"
import {
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withEffect,
  withEffectProps,
  withHandlers,
  withProps,
} from "spar"
import { Entry, Slot, countText } from "./calendar.ts"

const moves: Readonly<Record<string, (day: number, last: number) => number>> = {
  ArrowRight: (day) => day + 1,
  ArrowLeft: (day) => day - 1,
  ArrowDown: (day) => day + 7,
  ArrowUp: (day) => day - 7,
  Home: () => 1,
  End: (_day, last) => last,
}

const targetOf = (key: string, day: number, last: number): number | null => {
  const step = moves[key]
  if (step === undefined) return null
  const next = step(day, last)
  return next >= 1 && next <= last ? next : null
}

const choose = (selected: UiState.UiState<number>, tick: UiState.UiState<number>, day: number) => [
  UiState.set(selected, day),
  UiState.update(tick, (count) => count + 1),
]

export const DayCell = compose(
  withProps({
    slot: Props.Reactive(Slot),
    selected: Props.State(Schema.Int),
    tick: Props.State(Schema.Int),
    events: Props.Reactive(Schema.NullOr(Schema.Array(Entry))),
  }),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const now = yield* props.slot.get
      const handle = yield* Handle.make
      return {
        day: now.day,
        date: now.date,
        label: now.label,
        last: now.lastDay,
        dayText: now.day === null ? "" : String(now.day),
        handle,
      }
    }),
  ),
  withHandlers((props) => ({
    empty: Reactive.map(props.slot, (now) => now.day === null),
    today: Reactive.map(props.slot, (now) => now.isToday),
    other: Reactive.map(props.slot, (now) => now.day !== null && !now.isToday),
    selectedText: Reactive.map(props.selected, (now) => (now === props.day ? "true" : "false")),
    tabStop: Reactive.map(props.selected, (now) => (now === props.day ? 0 : -1)),
    hasCount: Reactive.map(
      props.events,
      (list) => list !== null && list.some((entry) => entry.date === props.date),
    ),
    countLabel: Reactive.map(props.events, (list) =>
      countText(list === null ? 0 : list.filter((entry) => entry.date === props.date).length),
    ),
    onClick: props.day === null ? [] : choose(props.selected, props.tick, props.day),
    onKey: (key: string) => {
      const day = props.day
      const next = day === null ? null : targetOf(key, day, props.last)
      return next === null ? [] : choose(props.selected, props.tick, next)
    },
  })),
  withEffect((props) =>
    Stream.runForEach(props.tick.changes, (count) =>
      Effect.gen(function* () {
        const now = yield* props.selected.get
        if (count > 0 && props.day !== null && now === props.day) {
          yield* Handle.focus(props.handle)
        }
      }),
    ),
  ),
)((props) => (
  <>
    <Show when={props.empty}>
      <div role="gridcell" />
    </Show>
    <Show when={props.today}>
      <div
        role="gridcell"
        class="day"
        aria-current="date"
        aria-label={props.label}
        aria-selected={props.selectedText}
        tabIndex={props.tabStop}
        ref={props.handle}
        onClick={props.onClick}
        onKeydown={(event) => props.onKey(event.key)}
      >
        <span>{props.dayText}</span>
        <Show when={props.hasCount}>
          <span>{props.countLabel}</span>
        </Show>
      </div>
    </Show>
    <Show when={props.other}>
      <div
        role="gridcell"
        class="day"
        aria-label={props.label}
        aria-selected={props.selectedText}
        tabIndex={props.tabStop}
        ref={props.handle}
        onClick={props.onClick}
        onKeydown={(event) => props.onKey(event.key)}
      >
        <span>{props.dayText}</span>
        <Show when={props.hasCount}>
          <span>{props.countLabel}</span>
        </Show>
      </div>
    </Show>
  </>
))
