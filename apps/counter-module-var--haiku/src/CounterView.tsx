import { Schema } from "effect"
import { Props, View } from "spar"

export const CounterView = View.make(
  "CounterView",
  {
    name: Schema.String,
    count: Props.Reactive(Schema.Finite),
    onDecrease: Props.Action,
    onIncrease: Props.Action,
  },
  (props) => (
    <div role="group" aria-label={props.name} class="counter">
      <p class="counter-name">{props.name}</p>
      <p role="status" aria-label={`${props.name} count`} class="counter-count">
        {props.count}
      </p>
      <button type="button" aria-label={`Decrease ${props.name}`} onClick={props.onDecrease}>
        −
      </button>
      <button type="button" aria-label={`Increase ${props.name}`} onClick={props.onIncrease}>
        +
      </button>
    </div>
  ),
)

export const HistoryLineView = View.make(
  "HistoryLineView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)
