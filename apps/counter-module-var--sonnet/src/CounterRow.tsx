import { Schema } from "effect"
import { Reactive, compose, withHandlers, withProps, withStore } from "spar"
import { CounterStore } from "./CounterStore.ts"

export const CounterRow = compose(
  withProps({ name: Schema.String }),
  withStore(CounterStore, (store) => ({
    counters: store.select.counters,
    change: store.commands.changed,
  })),
  withHandlers((props) => ({
    count: Reactive.map(props.counters, (all) =>
      String(all.find((counter) => counter.name === props.name)?.count ?? 0),
    ),
    onUp: props.change({ name: props.name, by: 1 }),
    onDown: props.change({ name: props.name, by: -1 }),
  })),
)((props) => (
  <section role="group" aria-label={props.name}>
    <span>{props.name}</span>
    <span role="status" aria-label={`${props.name} count`}>
      {props.count}
    </span>
    <button type="button" aria-label={`Decrease ${props.name}`} onClick={props.onDown}>
      −
    </button>
    <button type="button" aria-label={`Increase ${props.name}`} onClick={props.onUp}>
      +
    </button>
  </section>
))
