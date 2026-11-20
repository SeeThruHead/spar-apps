import { Schema } from "effect"
import { Store } from "spar"

const Counter = Schema.Struct({ name: Schema.String, count: Schema.Int })

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

const State = Schema.Struct({
  counters: Schema.Array(Counter),
  total: Schema.Int,
  history: Schema.Array(Entry),
  nextId: Schema.Int,
})

type State = typeof State.Type

type Entry = typeof Entry.Type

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

const limit = 20

const withEntry = (state: State, text: string): ReadonlyArray<Entry> =>
  [{ id: state.nextId, text }, ...state.history].slice(0, limit)

const signed = (by: number): string => (by > 0 ? "+1" : "-1")

export class CounterStore extends Store.Tag<CounterStore>()("counters/CounterStore", {
  state: State,
  initialState,
  actions: {
    changed: Store.action(
      Schema.Struct({ name: Schema.String, by: Schema.Int }),
      (state: State, { name, by }): State => {
        const found = state.counters.find((counter) => counter.name === name)
        const now = (found?.count ?? 0) + by
        return {
          ...state,
          counters: state.counters.map((counter) =>
            counter.name === name ? { ...counter, count: now } : counter,
          ),
          total: state.total + by,
          history: withEntry(state, `${name} ${signed(by)} (now ${now})`),
          nextId: state.nextId + 1,
        }
      },
    ),
    resetAll: Store.action(
      Schema.Void,
      (state: State): State => ({
        ...state,
        counters: state.counters.map((counter) => ({ ...counter, count: 0 })),
        history: withEntry(state, "Reset all"),
        nextId: state.nextId + 1,
      }),
    ),
  },
  selectors: {
    counters: Store.selector(Schema.Array(Counter), (state: State) => state.counters),
    total: Store.selector(Schema.Int, (state: State) => state.total),
    history: Store.selector(Schema.Array(Entry), (state: State) => state.history),
    empty: Store.selector(Schema.Boolean, (state: State) => state.history.length === 0),
  },
}) {}
