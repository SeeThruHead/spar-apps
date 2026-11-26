import { Schema } from "effect"
import { Layer } from "effect"
import { State as SparState, Store } from "spar"

const Counter = Schema.Struct({ name: Schema.String, count: Schema.Int })

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

const Change = Schema.Struct({ name: Schema.String, by: Schema.Int })

const CounterState = Schema.Struct({
  counters: Schema.Array(Counter),
  total: Schema.Int,
  history: Schema.Array(Entry),
  nextId: Schema.Int,
})

export type Counter = typeof Counter.Type

type Entry = typeof Entry.Type

type CounterState = typeof CounterState.Type

export const countOf = (all: ReadonlyArray<Counter>, name: string): number =>
  all.find((counter) => counter.name === name)?.count ?? 0

const record = (state: CounterState, text: string): ReadonlyArray<Entry> =>
  [{ id: state.nextId, text }, ...state.history].slice(0, 20)

export class CounterStore extends Store.Tag<CounterStore>()("counters/Counters", {
  state: CounterState,
  initialState: {
    counters: [
      { name: "Apples", count: 2 },
      { name: "Pears", count: 0 },
      { name: "Plums", count: 5 },
    ],
    total: 7,
    history: [],
    nextId: 1,
  },
  actions: {
    adjusted: Store.action(Change, (state: CounterState, change): CounterState => {
      const counters = state.counters.map((counter) =>
        counter.name === change.name ? { ...counter, count: counter.count + change.by } : counter,
      )
      const now = countOf(counters, change.name)
      const sign = change.by > 0 ? "+1" : "-1"

      return {
        counters,
        total: state.total + change.by,
        history: record(state, `${change.name} ${sign} (now ${now})`),
        nextId: state.nextId + 1,
      }
    }),
    resetAll: Store.action(Schema.Void, (state: CounterState): CounterState => ({
      counters: state.counters.map((counter) => ({ ...counter, count: 0 })),
      total: state.total,
      history: record(state, "Reset all"),
      nextId: state.nextId + 1,
    })),
  },
  selectors: {
    counters: Store.selector(Schema.Array(Counter), (state: CounterState) => state.counters),
    total: Store.selector(Schema.Int, (state: CounterState) => state.total),
    history: Store.selector(Schema.Array(Entry), (state: CounterState) => state.history),
    historyEmpty: Store.selector(Schema.Boolean, (state: CounterState) => state.history.length === 0),
  },
}) {}

export const layer = CounterStore.layer.pipe(Layer.provideMerge(SparState.layer))
