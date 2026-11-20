import { Schema } from "effect"
import { Store } from "spar"

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

const Counter = Schema.Struct({ name: Schema.String, count: Schema.Int })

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

const maxHistory = 20

const countOf = (state: State, name: string): number =>
  state.counters.find((counter) => counter.name === name)?.count ?? 0

const signOf = (by: number): string => (by > 0 ? "+1" : "-1")

const addEntry = (state: State, text: string) => [
  { id: state.nextId, text },
  ...state.history.slice(0, maxHistory - 1),
]

export class CounterStore extends Store.Tag<CounterStore>()("counters/CounterStore", {
  state: State,
  initialState,
  actions: {
    changed: Store.action(
      Schema.Struct({ name: Schema.String, by: Schema.Int }),
      (state: State, { name, by }): State => {
        const now = countOf(state, name) + by
        return {
          counters: state.counters.map((counter) =>
            counter.name === name ? { name: counter.name, count: now } : counter,
          ),
          total: state.total + by,
          history: addEntry(state, `${name} ${signOf(by)} (now ${now})`),
          nextId: state.nextId + 1,
        }
      },
    ),
    resetAll: Store.action(
      Schema.Void,
      (state: State): State => ({
        counters: state.counters.map((counter) => ({ name: counter.name, count: 0 })),
        total: state.total,
        history: addEntry(state, "Reset all"),
        nextId: state.nextId + 1,
      }),
    ),
  },
  selectors: {
    apples: Store.selector(Schema.Int, (state: State) => countOf(state, "Apples")),
    pears: Store.selector(Schema.Int, (state: State) => countOf(state, "Pears")),
    plums: Store.selector(Schema.Int, (state: State) => countOf(state, "Plums")),
    total: Store.selector(Schema.Int, (state: State) => state.total),
    history: Store.selector(Schema.Array(Entry), (state: State) => state.history),
    empty: Store.selector(Schema.Boolean, (state: State) => state.history.length === 0),
  },
}) {}
