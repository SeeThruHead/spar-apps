import { For, Reactive, Show, compose, withStore } from "spar"
import { CounterStore } from "./CounterStore.ts"

export const Root = compose(
  withStore(CounterStore, (store) => ({
    apples: store.select.apples,
    pears: store.select.pears,
    plums: store.select.plums,
    total: store.select.total,
    history: store.select.history,
    empty: store.select.empty,
    onIncreaseApples: store.commands.changed({ name: "Apples", by: 1 }),
    onDecreaseApples: store.commands.changed({ name: "Apples", by: -1 }),
    onIncreasePears: store.commands.changed({ name: "Pears", by: 1 }),
    onDecreasePears: store.commands.changed({ name: "Pears", by: -1 }),
    onIncreasePlums: store.commands.changed({ name: "Plums", by: 1 }),
    onDecreasePlums: store.commands.changed({ name: "Plums", by: -1 }),
    onReset: store.commands.resetAll(),
  })),
)((props) => (
  <main>
    <h1>Counters</h1>
    <section role="group" aria-label="Apples">
      <span>Apples</span>
      <output role="status" aria-label="Apples count">
        {props.apples}
      </output>
      <button type="button" aria-label="Decrease Apples" onClick={props.onDecreaseApples}>
        −
      </button>
      <button type="button" aria-label="Increase Apples" onClick={props.onIncreaseApples}>
        +
      </button>
    </section>
    <section role="group" aria-label="Pears">
      <span>Pears</span>
      <output role="status" aria-label="Pears count">
        {props.pears}
      </output>
      <button type="button" aria-label="Decrease Pears" onClick={props.onDecreasePears}>
        −
      </button>
      <button type="button" aria-label="Increase Pears" onClick={props.onIncreasePears}>
        +
      </button>
    </section>
    <section role="group" aria-label="Plums">
      <span>Plums</span>
      <output role="status" aria-label="Plums count">
        {props.plums}
      </output>
      <button type="button" aria-label="Decrease Plums" onClick={props.onDecreasePlums}>
        −
      </button>
      <button type="button" aria-label="Increase Plums" onClick={props.onIncreasePlums}>
        +
      </button>
    </section>
    <p>
      Total <output role="status" aria-label="Total">{props.total}</output>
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
