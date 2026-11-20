import { Schema } from "effect"
import { Store } from "spar"
import { elapsedAt } from "./time.ts"

const Phase = Schema.Literals(["idle", "running", "stopped"])

const State = Schema.Struct({
  phase: Phase,
  accumulated: Schema.Finite,
  runStartedAt: Schema.NullOr(Schema.Finite),
  lapMark: Schema.Finite,
  laps: Schema.Array(Schema.Finite),
})

type State = typeof State.Type

const Timing = Schema.Struct({
  phase: Phase,
  accumulated: Schema.Finite,
  runStartedAt: Schema.NullOr(Schema.Finite),
})

type Timing = typeof Timing.Type

const Moment = Schema.Struct({ at: Schema.Finite })

type Moment = typeof Moment.Type

const initialState: State = {
  phase: "idle",
  accumulated: 0,
  runStartedAt: null,
  lapMark: 0,
  laps: [],
}

const start = (state: State, at: number): State => ({
  ...state,
  phase: "running",
  runStartedAt: at,
})

const stop = (state: State, at: number): State => ({
  ...state,
  phase: "stopped",
  accumulated: elapsedAt(state, at),
  runStartedAt: null,
})

const lap = (state: State, at: number): State => {
  const total = elapsedAt(state, at)
  return { ...state, laps: [...state.laps, total - state.lapMark], lapMark: total }
}

const only = (phases: ReadonlyArray<State["phase"]>, reason: string) =>
  (state: State): string | null => (phases.includes(state.phase) ? null : reason)

export class StopwatchStore extends Store.Tag<StopwatchStore>()("stopwatch/StopwatchStore", {
  state: State,
  initialState,
  actions: {
    started: Store.action(
      Moment,
      (state: State, { at }: Moment): State => start(state, at),
      only(["idle", "stopped"], "The stopwatch is already running"),
    ),
    stopped: Store.action(
      Moment,
      (state: State, { at }: Moment): State => stop(state, at),
      only(["running"], "The stopwatch is not running"),
    ),
    lapped: Store.action(
      Moment,
      (state: State, { at }: Moment): State => lap(state, at),
      only(["running"], "Laps are recorded only while the stopwatch is running"),
    ),
    toggled: Store.action(Moment, (state: State, { at }): State =>
      state.phase === "running" ? stop(state, at) : start(state, at),
    ),
    reset: Store.action(
      Schema.Void,
      (): State => initialState,
      only(["stopped"], "Reset works only when the stopwatch is stopped"),
    ),
  },
  selectors: {
    phase: Store.selector(Phase, (state: State) => state.phase),
    timing: Store.selector(
      Timing,
      (state: State): Timing => ({
        phase: state.phase,
        accumulated: state.accumulated,
        runStartedAt: state.runStartedAt,
      }),
    ),
    laps: Store.selector(Schema.Array(Schema.Finite), (state: State) => state.laps),
  },
}) {}
