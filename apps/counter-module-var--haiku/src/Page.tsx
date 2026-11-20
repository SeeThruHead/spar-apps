import { Schema } from "effect"
import { For, Props, Reactive, Show, compose, withProps, withStore } from "spar"
import { CounterStore } from "./CounterStore.ts"

export const CounterRow = compose(
  withProps({
    name: Schema.String,
    count: Props.Reactive(Schema.Finite),
    onIncrease: Props.Action,
    onDecrease: Props.Action,
  }),
)((props) => (
  <div role="group" aria-label={props.name}>
    <span>{props.name}</span>
    <span role="status" aria-label={`${props.name} count`}>
      {props.count}
    </span>
    <button type="button" aria-label={`Decrease ${props.name}`} onClick={props.onDecrease}>
      −
    </button>
    <button type="button" aria-label={`Increase ${props.name}`} onClick={props.onIncrease}>
      +
    </button>
  </div>
))

export const Page = compose(
  withStore(CounterStore, (store) => ({
    apples: store.select.apples,
    pears: store.select.pears,
    plums: store.select.plums,
    total: store.select.total,
    history: store.select.history,
    empty: store.select.empty,
    increaseApples: store.commands.changed({ name: "Apples", by: 1 }),
    decreaseApples: store.commands.changed({ name: "Apples", by: -1 }),
    increasePears: store.commands.changed({ name: "Pears", by: 1 }),
    decreasePears: store.commands.changed({ name: "Pears", by: -1 }),
    increasePlums: store.commands.changed({ name: "Plums", by: 1 }),
    decreasePlums: store.commands.changed({ name: "Plums", by: -1 }),
    resetAll: store.commands.resetAll(),
  })),
)((props) => (
  <main>
    <h1>Counters</h1>
    <CounterRow
      name="Apples"
      count={props.apples}
      onIncrease={props.increaseApples}
      onDecrease={props.decreaseApples}
    />
    <CounterRow
      name="Pears"
      count={props.pears}
      onIncrease={props.increasePears}
      onDecrease={props.decreasePears}
    />
    <CounterRow
      name="Plums"
      count={props.plums}
      onIncrease={props.increasePlums}
      onDecrease={props.decreasePlums}
    />
    <p role="status" aria-label="Total">
      {props.total}
    </p>
    <button type="button" onClick={props.resetAll}>
      Reset all
    </button>
    <h2>History</h2>
    <ul aria-label="History">
      <For each={props.history} by={(entry) => String(entry.id)}>
        {(entry) => <li>{Reactive.map(entry, (now) => now.text)}</li>}
      </For>
    </ul>
    <Show when={props.empty}>
      <p>No changes yet</p>
    </Show>
  </main>
))
