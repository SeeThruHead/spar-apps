import { Clock, Effect, Schema } from "effect"
import { Store } from "spar"
import { formatTime } from "./format.ts"

const State = Schema.Struct({
  phase: Schema.Literals(["idle", "running", "stopped"]),
  base: Schema.Finite,
  startedAt: Schema.NullOr(Schema.Finite),
  lapMark: Schema.Finite,
  laps: Schema.Array(Schema.Finite),
  pendingLap: Schema.Boolean,
})

type State = typeof State.Type

const Timing = Schema.Struct({
  base: Schema.Finite,
  startedAt: Schema.NullOr(Schema.Finite),
})

export const Row = Schema.Struct({ id: Schema.Int, text: Schema.String })

export type Row = typeof Row.Type

const initialState: State = {
  phase: "idle",
  base: 0,
  startedAt: null,
  lapMark: 0,
  laps: [],
  pendingLap: false,
}

const markOf = (marked: boolean, index: number, fastest: number, slowest: number): string => {
  const fast = marked && index === fastest ? "Fastest" : ""
  const slow = marked && index === slowest ? "Slowest" : ""
  return fast + slow
}

const rowsOf = (laps: ReadonlyArray<number>): ReadonlyArray<Row> => {
  const shortest = Math.min(...laps)
  const longest = Math.max(...laps)
  const marked = laps.length >= 2 && shortest !== longest
  const fastest = laps.indexOf(shortest)
  const slowest = laps.indexOf(longest)
  return laps.map((time, index) => ({
    id: index + 1,
    text: [`Lap ${index + 1}`, formatTime(time), markOf(marked, index, fastest, slowest)]
      .filter((part) => part !== "")
      .join(" "),
  }))
}

const running = (state: State): State => ({ ...state, phase: "running", startedAt: null })

const halted = (state: State): State => ({ ...state, phase: "stopped", pendingLap: false })

const settle = (state: State, now: number): State =>
  state.startedAt === null
    ? state
    : { ...state, base: state.base + Math.max(0, now - state.startedAt), startedAt: null }

const lapped = (state: State, startedAt: number, now: number): State => {
  const elapsed = state.base + Math.max(0, now - startedAt)
  return {
    ...state,
    laps: [...state.laps, elapsed - state.lapMark],
    lapMark: elapsed,
    pendingLap: false,
  }
}

const stampRunning = (state: State, now: number): State => {
  if (state.startedAt === null) {
    return { ...state, startedAt: now }
  }
  return state.pendingLap ? lapped(state, state.startedAt, now) : state
}

const stampedState = (state: State, now: number): State =>
  state.phase === "running" ? stampRunning(state, now) : settle(state, now)

const whenRunning = (state: State): string | null =>
  state.phase === "running" ? null : "The stopwatch is not running"

const unlessRunning = (state: State): string | null =>
  state.phase === "running" ? "The stopwatch is already running" : null

export class StopwatchStore extends Store.Tag<StopwatchStore>()("stopwatch/Stopwatch", {
  state: State,
  initialState,
  actions: {
    startRequested: Store.action(Schema.Void, (state: State): State => running(state), unlessRunning),
    stopRequested: Store.action(Schema.Void, (state: State): State => halted(state), whenRunning),
    toggled: Store.action(Schema.Void, (state: State): State =>
      state.phase === "running" ? halted(state) : running(state),
    ),
    lapRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, pendingLap: true }),
      whenRunning,
    ),
    resetRequested: Store.action(
      Schema.Void,
      (): State => initialState,
      (state) => (state.phase === "stopped" ? null : "The stopwatch is not stopped"),
    ),
    stamped: Store.action(
      Schema.Struct({ now: Schema.Finite }),
      (state: State, { now }): State => stampedState(state, now),
    ),
  },
  selectors: {
    phase: Store.selector(State.fields.phase, (state: State) => state.phase),
    timing: Store.selector(Timing, (state: State) => ({
      base: state.base,
      startedAt: state.startedAt,
    })),
    rows: Store.selector(Schema.Array(Row), (state: State) => rowsOf(state.laps)),
    empty: Store.selector(Schema.Boolean, (state: State) => state.laps.length === 0),
  },
}) {}

export const stampAfterStart = Store.after(
  StopwatchStore.actions.startRequested,
  (_payload, _state: State, send) =>
    Effect.flatMap(Clock.currentTimeMillis, (now) => send(StopwatchStore.actions.stamped, { now })),
)

export const stampAfterStop = Store.after(
  StopwatchStore.actions.stopRequested,
  (_payload, _state: State, send) =>
    Effect.flatMap(Clock.currentTimeMillis, (now) => send(StopwatchStore.actions.stamped, { now })),
)

export const stampAfterToggle = Store.after(
  StopwatchStore.actions.toggled,
  (_payload, _state: State, send) =>
    Effect.flatMap(Clock.currentTimeMillis, (now) => send(StopwatchStore.actions.stamped, { now })),
)

export const stampAfterLap = Store.after(
  StopwatchStore.actions.lapRequested,
  (_payload, _state: State, send) =>
    Effect.flatMap(Clock.currentTimeMillis, (now) => send(StopwatchStore.actions.stamped, { now })),
)

export const reactions = [stampAfterStart, stampAfterStop, stampAfterToggle, stampAfterLap]
