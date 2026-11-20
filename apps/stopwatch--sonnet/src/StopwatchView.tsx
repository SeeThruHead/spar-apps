import { Schema } from "effect"
import { Props, View } from "spar"

export const StopwatchView = View.make(
  "StopwatchView",
  {
    elapsed: Props.Reactive(Schema.String),
    status: Props.Reactive(Schema.String),
    startOff: Props.Reactive(Schema.Boolean),
    stopOff: Props.Reactive(Schema.Boolean),
    lapOff: Props.Reactive(Schema.Boolean),
    resetOff: Props.Reactive(Schema.Boolean),
    emptyText: Props.Reactive(Schema.String),
    laps: Props.Element,
    onStart: Props.Action,
    onStop: Props.Action,
    onLap: Props.Action,
    onReset: Props.Action,
  },
  ({
    elapsed,
    status,
    startOff,
    stopOff,
    lapOff,
    resetOff,
    emptyText,
    laps,
    onStart,
    onStop,
    onLap,
    onReset,
  }) => (
    <main>
      <h1>Stopwatch</h1>
      <div role="timer" aria-label="Elapsed time">
        {elapsed}
      </div>
      <p role="status" aria-label="Stopwatch state">
        {status}
      </p>
      <div>
        <button type="button" disabled={startOff} onClick={onStart}>
          Start
        </button>
        <button type="button" disabled={stopOff} onClick={onStop}>
          Stop
        </button>
        <button type="button" disabled={lapOff} onClick={onLap}>
          Lap
        </button>
        <button type="button" disabled={resetOff} onClick={onReset}>
          Reset
        </button>
      </div>
      <ul role="list" aria-label="Laps">
        {laps}
      </ul>
      <p>{emptyText}</p>
    </main>
  ),
)

export const LapRowView = View.make(
  "LapRowView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)
