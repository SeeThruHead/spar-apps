import { For, Reactive, Show, compose, withStore } from "spar"
import { CounterRow } from "./CounterRow.tsx"
import { CounterStore } from "./CounterStore.ts"

export const Page = compose(
  withStore(CounterStore, (store) => ({
    total: Reactive.map(store.select.total, String),
    history: store.select.history,
    empty: store.select.empty,
    onReset: store.commands.resetAll(),
  })),
)((props) => (
  <main>
    <h1>Counters</h1>
    <CounterRow name="Apples" />
    <CounterRow name="Pears" />
    <CounterRow name="Plums" />
    <p>
      Total:{" "}
      <span role="status" aria-label="Total">
        {props.total}
      </span>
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
