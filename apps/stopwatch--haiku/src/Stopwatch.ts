import { DateTime, Effect, Schedule, Stream, pipe } from "effect"
import { Events, Reactive, View } from "spar"
import type { LapRow } from "./time.ts"
import { elapsedAt, formatTime, lapRows } from "./time.ts"
import { StopwatchStore } from "./StopwatchStore.ts"
import { LapRowView, NoLapsView, StopwatchView } from "./StopwatchView.tsx"

const clockNow = Effect.map(DateTime.now, DateTime.toEpochMillis)

const isLapKey = (event: {
  readonly key: string
  readonly ctrlKey: boolean
  readonly altKey: boolean
  readonly metaKey: boolean
  readonly repeat: boolean
}): boolean =>
  (event.key === "l" || event.key === "L") &&
  !event.ctrlKey &&
  !event.altKey &&
  !event.metaKey &&
  !event.repeat

export const Stopwatch = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StopwatchStore
    const begun = yield* clockNow
    const ticks = yield* Reactive.fromStream(
      begun,
      pipe(
        Stream.fromSchedule(Schedule.spaced("10 millis")),
        Stream.mapEffect(() => clockNow),
      ),
    )
    const shown = yield* Reactive.zip(ticks, store.select.timing)

    const toggle = Effect.flatMap(clockNow, (at) => store.commands.toggled({ at }))
    const startAction = Effect.flatMap(clockNow, (at) => store.commands.started({ at }))
    const stopAction = Effect.flatMap(clockNow, (at) => store.commands.stopped({ at }))
    const lapAction = Effect.flatMap(clockNow, (at) => store.commands.lapped({ at }))

    yield* Events.onDocument("keydown", (event) => (event.key === " " ? Events.cancel(event) : []))
    yield* Events.onDocument("keyup", (event) => (event.key === " " ? Events.cancel(event) : []))
    yield* Events.onDocument("keydown", (event) =>
      event.key === " " && !event.repeat ? toggle : [],
    )
    yield* Events.onDocument("keydown", (event) =>
      isLapKey(event) ? lapAction : [],
    )

    return {
      elapsed: Reactive.map(shown, ([at, timing]) => formatTime(elapsedAt(timing, at))),
      state: Reactive.map(store.select.phase, (phase) =>
        phase === "idle" ? "Idle" : phase === "running" ? "Running" : "Stopped",
      ),
      startDisabled: Reactive.map(store.select.phase, (phase) => phase === "running"),
      stopDisabled: Reactive.map(store.select.phase, (phase) => phase !== "running"),
      lapDisabled: Reactive.map(store.select.phase, (phase) => phase !== "running"),
      resetDisabled: Reactive.map(store.select.phase, (phase) => phase !== "stopped"),
      onStart: startAction,
      onStop: stopAction,
      onLap: lapAction,
      onReset: store.commands.reset(),
      laps: yield* pipe(
        Reactive.map(store.select.laps, lapRows),
        Reactive.mapBy(
          (row: LapRow) => String(row.number),
          LapRowView,
          (row) => ({ text: Reactive.map(row, (current) => current.text) }),
        ),
      ),
      noLaps: yield* pipe(
        Reactive.map(store.select.laps, (laps) => laps.length === 0),
        Reactive.when(NoLapsView, {}),
      ),
    }
  }),
)(StopwatchView)
