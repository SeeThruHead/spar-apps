import { Schema } from "effect"
import { For, Reactive, Show, compose, withHandlers, withProps, withStore } from "spar"
import { CounterStore, countOf } from "./CounterStore.ts"

export const CounterRow = compose(
  withProps({ name: Schema.String }),
  withStore(CounterStore, (store) => ({
    counters: store.select.counters,
    adjust: store.commands.adjusted,
  })),
  withHandlers((props) => ({
    count: Reactive.map(props.counters, (all) => String(countOf(all, props.name))),
    decrease: props.adjust({ name: props.name, by: -1 }),
    increase: props.adjust({ name: props.name, by: 1 }),
  })),
)((props) => (
  <section role="group" aria-label={props.name} class="counter">
    <span class="name">{props.name}</span>
    <span role="status" aria-label={`${props.name} count`}>
      {props.count}
    </span>
    <button type="button" aria-label={`Decrease ${props.name}`} onClick={props.decrease}>
      −
    </button>
    <button type="button" aria-label={`Increase ${props.name}`} onClick={props.increase}>
      +
    </button>
  </section>
))

export const Root = compose(
  withStore(CounterStore, (store) => ({
    total: store.select.total,
    history: store.select.history,
    empty: store.select.historyEmpty,
    reset: store.commands.resetAll,
  })),
  withHandlers((props) => ({
    resetAll: props.reset(),
  })),
)((props) => (
  <main>
    <h1>Counters</h1>
    <CounterRow name="Apples" />
    <CounterRow name="Pears" />
    <CounterRow name="Plums" />
    <p>
      Total <span role="status" aria-label="Total">{props.total}</span>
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
