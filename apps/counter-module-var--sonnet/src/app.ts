import { Effect, Schema, pipe } from "effect"
import { Reactive, View } from "spar"
import "./styles.css"
import { CounterStore, type Entry } from "./CounterStore.ts"
import { CounterView, EmptyHistoryView, HistoryLineView, RootView } from "./CounterViews.tsx"

const Counter = View.taking(
  { name: Schema.String },
  Effect.fnUntraced(function* ({ name }) {
    const store = yield* CounterStore

    return {
      name,
      count: Reactive.map(store.select.counts, (counts) => counts[name] ?? 0),
      onDecrease: store.commands.changed({ name, delta: -1 }),
      onIncrease: store.commands.changed({ name, delta: 1 }),
    }
  }),
)(CounterView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* CounterStore

    return {
      apples: yield* View.child(Counter, { name: "Apples" }),
      pears: yield* View.child(Counter, { name: "Pears" }),
      plums: yield* View.child(Counter, { name: "Plums" }),
      total: store.select.total,
      onReset: store.commands.resetAll(),
      empty: yield* pipe(
        store.select.empty,
        Reactive.when(EmptyHistoryView, { message: "No changes yet" }),
      ),
      history: yield* pipe(
        store.select.history,
        Reactive.mapBy(
          (entry: Entry) => String(entry.id),
          HistoryLineView,
          (entry) => ({ text: Reactive.map(entry, (now) => now.text) }),
        ),
      ),
    }
  }),
)(RootView)

export const layer = CounterStore.layer()
