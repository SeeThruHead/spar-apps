import { Schema } from "effect"
import { Props, View } from "spar"

export const CounterView = View.make(
  "CounterView",
  {
    count: Props.Reactive(Schema.Finite),
    state: Props.Reactive(Schema.String),
    onAdd: Props.Action,
    onReset: Props.Action,
  },
  (props) => (
    <main>
      <h1>Counter</h1>
      <p role="status" aria-label="Count">
        {props.count}
      </p>
      <p role="status" aria-label="Reset state">
        {props.state}
      </p>
      <button type="button" onClick={props.onAdd}>
        Add one
      </button>{" "}
      <button type="button" onClick={props.onReset}>
        Reset
      </button>
    </main>
  ),
)
