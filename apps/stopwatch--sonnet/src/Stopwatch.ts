import { Clock, Effect, Schedule, Stream, pipe } from "effect"
import { Events, Props, Reactive, View } from "spar"
import { formatTime } from "./format.ts"
import { LapRowView, StopwatchView } from "./StopwatchView.tsx"
import { Row, StopwatchStore } from "./StopwatchStore.ts"

const LapRow = View.taking(
  { row: Props.Reactive(Row) },
  ({ row }) => Effect.succeed({ text: Reactive.map(row, (found) => found.text) }),
)(LapRowView)

const isSpace = (event: KeyboardEvent): boolean => event.key === " " || event.code === "Space"

const isLapKey = (event: KeyboardEvent): boolean =>
  (event.key === "l" || event.key === "L") && !event.ctrlKey && !event.altKey && !event.metaKey

const statusText = (phase: "idle" | "running" | "stopped"): string =>
  phase === "running" ? "Running" : phase === "stopped" ? "Stopped" : "Idle"

export const Stopwatch = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StopwatchStore
    const first = yield* Clock.currentTimeMillis
    const now = yield* Reactive.fromStream(
      first,
      Stream.fromSchedule(Schedule.spaced("5 millis")).pipe(
        Stream.mapEffect(() => Clock.currentTimeMillis),
      ),
    )
    const clocked = yield* Reactive.zip(store.select.timing, now)

    yield* Events.onDocument("keydown", (event) =>
      isSpace(event)
        ? event.repeat
          ? [Events.cancel(event)]
          : [Events.cancel(event), store.commands.toggled()]
        : isLapKey(event)
          ? [store.commands.lapRequested()]
          : [],
    )
    yield* Events.onDocument("keyup", (event) => (isSpace(event) ? [Events.cancel(event)] : []))

    const laps = yield* pipe(
      store.select.rows,
      Reactive.mapBy(
        (row: Row) => String(row.id),
        LapRow,
        (row) => ({ row }),
      ),
    )

    return {
      elapsed: Reactive.map(clocked, ([timing, current]) =>
        formatTime(
          timing.startedAt === null
            ? timing.base
            : timing.base + Math.max(0, current - timing.startedAt),
        ),
      ),
      status: Reactive.map(store.select.phase, statusText),
      startOff: Reactive.map(store.select.phase, (phase) => phase === "running"),
      stopOff: Reactive.map(store.select.phase, (phase) => phase !== "running"),
      lapOff: Reactive.map(store.select.phase, (phase) => phase !== "running"),
      resetOff: Reactive.map(store.select.phase, (phase) => phase !== "stopped"),
      emptyText: Reactive.map(store.select.empty, (empty) => (empty ? "No laps yet" : "")),
      laps,
      onStart: store.commands.startRequested(),
      onStop: store.commands.stopRequested(),
      onLap: store.commands.lapRequested(),
      onReset: store.commands.resetRequested(),
    }
  }),
)(StopwatchView)
