import { Schema } from "effect"
import { Store } from "spar"

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

export type Entry = typeof Entry.Type

const State = Schema.Struct({
  counts: Schema.Record(Schema.String, Schema.Finite),
  total: Schema.Finite,
  history: Schema.Array(Entry),
  nextId: Schema.Int,
})

type State = typeof State.Type

const initialState: State = {
  counts: { Apples: 2, Pears: 0, Plums: 5 },
  total: 7,
  history: [],
  nextId: 1,
}

const historyLimit = 20

const withEntry = (state: State, text: string): ReadonlyArray<Entry> =>
  [{ id: state.nextId, text }, ...state.history].slice(0, historyLimit)

export class CounterStore extends Store.Tag<CounterStore>()("counters/CounterStore", {
  state: State,
  initialState,
  actions: {
    changed: Store.action(
      Schema.Struct({ name: Schema.String, delta: Schema.Int }),
      (state: State, { name, delta }): State => {
        const now = (state.counts[name] ?? 0) + delta
        const sign = delta > 0 ? "+1" : "-1"

        return {
          counts: { ...state.counts, [name]: now },
          total: state.total + delta,
          history: withEntry(state, `${name} ${sign} (now ${now})`),
          nextId: state.nextId + 1,
        }
      },
    ),
    resetAll: Store.action(
      Schema.Void,
      (state: State): State => ({
        counts: { Apples: 0, Pears: 0, Plums: 0 },
        total: state.total,
        history: withEntry(state, "Reset all"),
        nextId: state.nextId + 1,
      }),
    ),
  },
  selectors: {
    counts: Store.selector(Schema.Record(Schema.String, Schema.Finite), (state: State) => state.counts),
    total: Store.selector(Schema.Finite, (state: State) => state.total),
    history: Store.selector(Schema.Array(Entry), (state: State) => state.history),
    empty: Store.selector(Schema.Boolean, (state: State) => state.history.length === 0),
  },
}) {}
