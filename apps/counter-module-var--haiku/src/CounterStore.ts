import { Schema } from "effect"
import { Store } from "spar"

const Counter = Schema.Struct({ name: Schema.String, count: Schema.Int })

type Counter = typeof Counter.Type

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

type Entry = typeof Entry.Type

const State = Schema.Struct({
  counters: Schema.Array(Counter),
  total: Schema.Int,
  history: Schema.Array(Entry),
  nextId: Schema.Int,
})

type State = typeof State.Type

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

const HISTORY_LIMIT = 20

const change = (state: State, name: string, delta: number): State => {
  const counters = state.counters.map((counter) =>
    counter.name === name ? { ...counter, count: counter.count + delta } : counter,
  )
  const now = counters.find((counter) => counter.name === name)?.count ?? 0
  const text = `${name} ${delta > 0 ? "+1" : "-1"} (now ${now})`

  return {
    counters,
    total: state.total + delta,
    history: [{ id: state.nextId, text }, ...state.history].slice(0, HISTORY_LIMIT),
    nextId: state.nextId + 1,
  }
}

export class CounterStore extends Store.Tag<CounterStore>()("counters/Counters", {
  state: State,
  initialState,
  actions: {
    increased: Store.action(Schema.String, (state: State, name: string): State =>
      change(state, name, 1),
    ),
    decreased: Store.action(Schema.String, (state: State, name: string): State =>
      change(state, name, -1),
    ),
    resetAll: Store.action(Schema.Void, (state: State): State => ({
      counters: state.counters.map((counter) => ({ ...counter, count: 0 })),
      total: state.total,
      history: [{ id: state.nextId, text: "Reset all" }, ...state.history].slice(
        0,
        HISTORY_LIMIT,
      ),
      nextId: state.nextId + 1,
    })),
  },
  selectors: {
    counters: Store.selector(Schema.Array(Counter), (state: State) => state.counters),
    total: Store.selector(Schema.Int, (state: State) => state.total),
    history: Store.selector(Schema.Array(Entry), (state: State) => state.history),
    empty: Store.selector(Schema.Boolean, (state: State) => state.history.length === 0),
  },
}) {}
