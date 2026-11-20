import { Schema } from "effect"
import { Store } from "spar"

const Counter = Schema.Struct({ name: Schema.String, count: Schema.Finite })

export type Counter = typeof Counter.Type

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

export type Entry = typeof Entry.Type

const State = Schema.Struct({
  counters: Schema.Array(Counter),
  total: Schema.Finite,
  history: Schema.Array(Entry),
  nextId: Schema.Int,
})

type State = typeof State.Type

const HISTORY_LIMIT = 20

const initialState: State = {
  counters: [
    { name: "Apples", count: 2 },
    { name: "Pears", count: 0 },
    { name: "Plums", count: 5 },
  ],
  total: 7,
  history: [],
  nextId: 1,
}

const withEntry = (state: State, text: string): State => ({
  ...state,
  history: [{ id: state.nextId, text }, ...state.history].slice(0, HISTORY_LIMIT),
  nextId: state.nextId + 1,
})

const changed = (state: State, name: string, step: number): State => {
  const counters = state.counters.map((counter) =>
    counter.name === name ? { ...counter, count: counter.count + step } : counter,
  )
  const now = counters.find((counter) => counter.name === name)?.count ?? 0

  return withEntry(
    { ...state, counters, total: state.total + step },
    `${name} ${step > 0 ? "+1" : "-1"} (now ${now})`,
  )
}

export class CounterStore extends Store.Tag<CounterStore>()("counters/Counters", {
  state: State,
  initialState,
  actions: {
    increased: Store.action(Schema.String, (state: State, name: string): State =>
      changed(state, name, 1),
    ),
    decreased: Store.action(Schema.String, (state: State, name: string): State =>
      changed(state, name, -1),
    ),
    resetAll: Store.action(Schema.Void, (state: State): State =>
      withEntry(
        {
          ...state,
          counters: state.counters.map((counter) => ({ ...counter, count: 0 })),
        },
        "Reset all",
      ),
    ),
  },
  selectors: {
    counters: Store.selector(Schema.Array(Counter), (state: State) => state.counters),
    total: Store.selector(Schema.Finite, (state: State) => state.total),
    history: Store.selector(Schema.Array(Entry), (state: State) => state.history),
    empty: Store.selector(Schema.String, (state: State) =>
      state.history.length === 0 ? "No changes yet" : "",
    ),
  },
}) {}
