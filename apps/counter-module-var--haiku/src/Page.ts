import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { type Counter, CounterStore, type Entry } from "./CounterStore.ts"
import { CounterView, HistoryLineView } from "./CounterView.tsx"
import { PageView } from "./PageView.tsx"

export const Page = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* CounterStore

    return {
      counters: yield* pipe(
        store.select.counters,
        Reactive.mapBy(
          (counter: Counter) => counter.name,
          CounterView,
          (counter, name) => ({
            name,
            count: Reactive.map(counter, (now) => now.count),
            onDecrease: store.commands.decreased(name),
            onIncrease: store.commands.increased(name),
          }),
        ),
      ),
      total: store.select.total,
      empty: store.select.empty,
      history: yield* pipe(
        store.select.history,
        Reactive.mapBy(
          (entry: Entry) => String(entry.id),
          HistoryLineView,
          (entry) => ({ text: Reactive.map(entry, (now) => now.text) }),
        ),
      ),
      onReset: store.commands.resetAll(),
    }
  }),
)(PageView)
