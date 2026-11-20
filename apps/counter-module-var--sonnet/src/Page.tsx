import { For, Reactive, Show, compose, withStore } from "spar"
import { CounterRow } from "./CounterRow.tsx"
import { CounterStore } from "./CounterStore.ts"

export const Root = compose(
  withStore(CounterStore, (store) => ({
    apples: store.select.apples,
    pears: store.select.pears,
    plums: store.select.plums,
    total: store.select.total,
    history: store.select.history,
    empty: store.select.empty,
    decreaseApples: store.commands.changed({ name: "Apples", by: -1 }),
    increaseApples: store.commands.changed({ name: "Apples", by: 1 }),
    decreasePears: store.commands.changed({ name: "Pears", by: -1 }),
    increasePears: store.commands.changed({ name: "Pears", by: 1 }),
    decreasePlums: store.commands.changed({ name: "Plums", by: -1 }),
    increasePlums: store.commands.changed({ name: "Plums", by: 1 }),
    onReset: store.commands.resetAll(),
  })),
)((props) => (
  <main>
    <h1>Counters</h1>
    <CounterRow
      name="Apples"
      count={props.apples}
      onDecrease={props.decreaseApples}
      onIncrease={props.increaseApples}
    />
    <CounterRow
      name="Pears"
      count={props.pears}
      onDecrease={props.decreasePears}
      onIncrease={props.increasePears}
    />
    <CounterRow
      name="Plums"
      count={props.plums}
      onDecrease={props.decreasePlums}
      onIncrease={props.increasePlums}
    />
    <p>
      Total{" "}
      <output role="status" aria-label="Total">
        {props.total}
      </output>
    </p>
    <button type="button" onClick={props.onReset}>
      Reset all
    </button>
    <h2>History</h2>
    <Show when={props.empty}>
      <p>No changes yet</p>
    </Show>
    <ul aria-label="History">
      <For each={props.history} by={(entry) => String(entry.id)}>
        {(entry) => <li>{Reactive.map(entry, (now) => now.text)}</li>}
      </For>
    </ul>
  </main>
))
