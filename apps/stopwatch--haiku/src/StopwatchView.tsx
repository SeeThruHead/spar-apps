import { Schema } from "effect"
import { Props, View } from "spar"

export const StopwatchView = View.make(
  "StopwatchView",
  {
    elapsed: Props.Reactive(Schema.String),
    state: Props.Reactive(Schema.String),
    startDisabled: Props.Reactive(Schema.Boolean),
    stopDisabled: Props.Reactive(Schema.Boolean),
    lapDisabled: Props.Reactive(Schema.Boolean),
    resetDisabled: Props.Reactive(Schema.Boolean),
    onStart: Props.Action,
    onStop: Props.Action,
    onLap: Props.Action,
    onReset: Props.Action,
    laps: Props.Element,
    noLaps: Props.Element,
  },
  (props) => (
    <main class="stopwatch">
      <h1>Stopwatch</h1>
      <div class="elapsed" role="timer" aria-label="Elapsed time">
        {props.elapsed}
      </div>
      <p class="state" role="status" aria-label="Stopwatch state">
        {props.state}
      </p>
      <div class="controls">
        <button type="button" disabled={props.startDisabled} onClick={props.onStart}>
          Start
        </button>
        <button type="button" disabled={props.stopDisabled} onClick={props.onStop}>
          Stop
        </button>
        <button type="button" disabled={props.lapDisabled} onClick={props.onLap}>
          Lap
        </button>
        <button type="button" disabled={props.resetDisabled} onClick={props.onReset}>
          Reset
        </button>
      </div>
      <div class="laps">
        <ul role="list" aria-label="Laps">
          {props.laps}
        </ul>
        {props.noLaps}
      </div>
    </main>
  ),
)

export const LapRowView = View.make(
  "LapRowView",
  {
    text: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.text}</li>,
)

export const NoLapsView = View.make("NoLapsView", {}, () => <p class="no-laps">No laps yet</p>)
