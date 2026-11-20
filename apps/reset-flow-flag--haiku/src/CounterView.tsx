import { Schema } from "effect"
import { Props, View } from "spar"

export const CounterView = View.make(
  "CounterView",
  {
    count: Props.Reactive(Schema.Int),
    resetState: Props.Reactive(Schema.String),
    onAdd: Props.Action,
    onReset: Props.Action,
  },
  (props) => (
    <main class="counter">
      <h1>Counter</h1>
      <div role="status" aria-label="Count" class="count">
        {props.count}
      </div>
      <div role="status" aria-label="Reset state" class="reset-state">
        {props.resetState}
      </div>
      <p>
        <button type="button" onClick={props.onAdd}>
          Add one
        </button>{" "}
        <button type="button" onClick={props.onReset}>
          Reset
        </button>
      </p>
    </main>
  ),
)
