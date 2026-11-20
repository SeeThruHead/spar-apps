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
  ({ name, count, onDecrease, onIncrease }) => (
    <div role="group" aria-label={name} class="counter">
      <span class="name">{name}</span>
      <span role="status" aria-label={`${name} count`}>
        {count}
      </span>
      <button type="button" aria-label={`Decrease ${name}`} onClick={onDecrease}>
        −
      </button>
      <button type="button" aria-label={`Increase ${name}`} onClick={onIncrease}>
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

export const EmptyHistoryView = View.make(
  "EmptyHistoryView",
  { message: Schema.String },
  ({ message }) => <p>{message}</p>,
)

export const RootView = View.make(
  "RootView",
  {
    apples: Props.Element,
    pears: Props.Element,
    plums: Props.Element,
    total: Props.Reactive(Schema.Finite),
    onReset: Props.Action,
    empty: Props.Element,
    history: Props.Element,
  },
  (props) => (
    <main>
      <h1>Counters</h1>
      {props.apples}
      {props.pears}
      {props.plums}
      <p>
        Total: <span role="status" aria-label="Total">{props.total}</span>
      </p>
      <button type="button" onClick={props.onReset}>
        Reset all
      </button>
      <h2>History</h2>
      {props.empty}
      <ul aria-label="History">{props.history}</ul>
    </main>
  ),
)
