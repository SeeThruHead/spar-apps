import { For, Reactive, Show, compose, withStore } from "spar"
import { CounterStore } from "./CounterStore.ts"

export const CountersPage = compose(
  withStore(CounterStore, (store) => ({
    counters: store.select.counters,
    total: store.select.total,
    history: store.select.history,
    empty: store.select.empty,
    onIncrease: (name: string) => store.commands.increased(name),
    onDecrease: (name: string) => store.commands.decreased(name),
    onReset: store.commands.resetAll(),
  })),
)((props) => (
  <main>
    <h1>Counters</h1>
    <For each={props.counters} by={(counter) => counter.name}>
      {(counter, name) => (
        <div role="group" aria-label={name} class="counter">
          <span>{name}</span>
          <output role="status" aria-label={`${name} count`}>
            {Reactive.map(counter, (now) => now.count)}
          </output>
          <button type="button" aria-label={`Decrease ${name}`} onClick={props.onDecrease(name)}>
            −
          </button>
          <button type="button" aria-label={`Increase ${name}`} onClick={props.onIncrease(name)}>
            +
          </button>
        </div>
      )}
    </For>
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
