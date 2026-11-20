import { Schema } from "effect"
import { Store } from "spar"

const Counts = Schema.Struct({
  Apples: Schema.Finite,
  Pears: Schema.Finite,
  Plums: Schema.Finite,
})

const Entry = Schema.Struct({
  id: Schema.Finite,
  text: Schema.String,
})

const State = Schema.Struct({
  counts: Counts,
  total: Schema.Finite,
  history: Schema.Array(Entry),
  nextId: Schema.Finite,
})

type Counts = typeof Counts.Type
type State = typeof State.Type

const MAX_HISTORY = 20

const initialState: State = {
  counts: { Apples: 2, Pears: 0, Plums: 5 },
  total: 7,
  history: [],
  nextId: 1,
}

const Change = Schema.Struct({
  name: Schema.Literals(["Apples", "Pears", "Plums"]),
  by: Schema.Finite,
})

type Change = typeof Change.Type

const withCount = (counts: Counts, name: Change["name"], by: number): Counts => ({
  Apples: name === "Apples" ? counts.Apples + by : counts.Apples,
  Pears: name === "Pears" ? counts.Pears + by : counts.Pears,
  Plums: name === "Plums" ? counts.Plums + by : counts.Plums,
})

const record = (state: State, text: string): State => ({
  ...state,
  nextId: state.nextId + 1,
  history: [{ id: state.nextId, text }, ...state.history].slice(0, MAX_HISTORY),
})

const changed = Store.action(Change, (state: State, change: Change): State => {
  const counts = withCount(state.counts, change.name, change.by)
  const sign = change.by > 0 ? "+1" : "-1"
  return record(
    { ...state, counts, total: state.total + change.by },
    `${change.name} ${sign} (now ${counts[change.name]})`,
  )
})

const resetAll = Store.action(
  Schema.Void,
  (state: State): State => record({ ...state, counts: { Apples: 0, Pears: 0, Plums: 0 } }, "Reset all"),
)

export class CounterStore extends Store.Tag<CounterStore>()("counters/CounterStore", {
  state: State,
  initialState,
  actions: { changed, resetAll },
  selectors: {
    apples: Store.selector(Schema.Finite, (state: State) => state.counts.Apples),
    pears: Store.selector(Schema.Finite, (state: State) => state.counts.Pears),
    plums: Store.selector(Schema.Finite, (state: State) => state.counts.Plums),
    total: Store.selector(Schema.Finite, (state: State) => state.total),
    history: Store.selector(Schema.Array(Entry), (state: State) => state.history),
    empty: Store.selector(Schema.Boolean, (state: State) => state.history.length === 0),
  },
}) {}
