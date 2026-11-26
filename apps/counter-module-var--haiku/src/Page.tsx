import { Schema } from "effect"
import { Reactive, Show, For, compose, withHandlers, withProps, withStore } from "spar"
import { CountersStore, countOf } from "./CountersStore.ts"

export const Counter = compose(
  withProps({ name: Schema.String }),
  withStore(CountersStore, (store) => ({
    counts: store.select.counts,
    change: store.commands.changed,
  })),
  withHandlers((props) => ({
    count: Reactive.map(props.counts, (all) => String(countOf(all, props.name))),
    onDecrease: props.change({ name: props.name, by: -1 }),
    onIncrease: props.change({ name: props.name, by: 1 }),
  })),
)((props) => (
  <section role="group" aria-label={props.name}>
    <p>{props.name}</p>
    <p role="status" aria-label={`${props.name} count`}>
      {props.count}
    </p>
    <button type="button" aria-label={`Decrease ${props.name}`} onClick={props.onDecrease}>
      −
    </button>
    <button type="button" aria-label={`Increase ${props.name}`} onClick={props.onIncrease}>
      +
    </button>
  </section>
))

export const History = compose(
  withStore(CountersStore, (store) => ({
    entries: store.select.history,
    empty: store.select.empty,
  })),
)((props) => (
  <section>
    <h2>History</h2>
    <Show when={props.empty}>
      <p>No changes yet</p>
    </Show>
    <ul aria-label="History">
      <For each={props.entries} by={(entry) => String(entry.id)}>
        {(entry) => <li>{Reactive.map(entry, (now) => now.text)}</li>}
      </For>
    </ul>
  </section>
))

export const Root = compose(
  withStore(CountersStore, (store) => ({
    total: store.select.total,
    onReset: store.commands.resetAll(),
  })),
  withHandlers((props) => ({
    totalText: Reactive.map(props.total, String),
  })),
)((props) => (
  <main>
    <h1>Counters</h1>
    <Counter name="Apples" />
    <Counter name="Pears" />
    <Counter name="Plums" />
    <p role="status" aria-label="Total">
      {props.totalText}
    </p>
    <button type="button" onClick={props.onReset}>
      Reset all
    </button>
    <History />
  </main>
))
