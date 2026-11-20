import { Effect } from "effect"
import { Reactive, View } from "spar"
import { CounterStore } from "./CounterStore.ts"
import { CounterView } from "./CounterView.tsx"

export const Counter = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* CounterStore

    return {
      count: store.select.count,
      resetState: Reactive.map(store.select.resetting, (resetting) =>
        resetting ? "Resetting" : "Idle",
      ),
      onAdd: store.commands.incremented(),
      onReset: store.commands.resetClicked(),
    }
  }),
)(CounterView)
