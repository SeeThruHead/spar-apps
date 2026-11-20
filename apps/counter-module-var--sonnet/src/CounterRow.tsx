import { Schema } from "effect"
import { Props, compose, withProps } from "spar"

export const CounterRow = compose(
  withProps({
    name: Schema.String,
    count: Props.Reactive(Schema.Int),
    onDecrease: Props.Action,
    onIncrease: Props.Action,
  }),
)((props) => (
  <div role="group" aria-label={props.name}>
    <span>{props.name}</span>
    <output role="status" aria-label={`${props.name} count`}>
      {props.count}
    </output>
    <button type="button" aria-label={`Decrease ${props.name}`} onClick={props.onDecrease}>
      −
    </button>
    <button type="button" aria-label={`Increase ${props.name}`} onClick={props.onIncrease}>
      +
    </button>
  </div>
))
