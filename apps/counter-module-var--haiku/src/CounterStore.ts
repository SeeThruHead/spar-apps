import { Schema } from "effect"
import { Store } from "spar"

const Name = Schema.Literals(["Apples", "Pears", "Plums"])

const Counts = Schema.Struct({
  Apples: Schema.Finite,
  Pears: Schema.Finite,
  Plums: Schema.Finite,
})

const Entry = Schema.Struct({ id: Schema.Finite, text: Schema.String })

const State = Schema.Struct({
  counts: Counts,
  total: Schema.Finite,
  history: Schema.Array(Entry),
  nextId: Schema.Finite,
})

type State = typeof State.Type
type Counts = typeof Counts.Type
type Name = typeof Name.Type

const Change = Schema.Struct({ name: Name, by: Schema.Finite })

type Change = typeof Change.Type

const initialState: State = {
  counts: { Apples: 2, Pears: 0, Plums: 5 },
  total: 7,
  history: [],
  nextId: 0,
}

const bump = (counts: Counts, name: Name, by: number): Counts => ({
  Apples: name === "Apples" ? counts.Apples + by : counts.Apples,
  Pears: name === "Pears" ? counts.Pears + by : counts.Pears,
  Plums: name === "Plums" ? counts.Plums + by : counts.Plums,
})

const record = (state: State, text: string): State => ({
  ...state,
  history: [{ id: state.nextId, text }, ...state.history].slice(0, 20),
  nextId: state.nextId + 1,
})

const changed = Store.action(Change, (state: State, change: Change): State => {
  const counts = bump(state.counts, change.name, change.by)
  const sign = change.by > 0 ? "+1" : "-1"
  return record(
    { ...state, counts, total: state.total + change.by },
    `${change.name} ${sign} (now ${counts[change.name]})`,
  )
})

const resetAll = Store.action(Schema.Void, (state: State): State =>
  record({ ...state, counts: { Apples: 0, Pears: 0, Plums: 0 } }, "Reset all"),
)

const apples = Store.selector(Schema.Finite, (state: State) => state.counts.Apples)
const pears = Store.selector(Schema.Finite, (state: State) => state.counts.Pears)
const plums = Store.selector(Schema.Finite, (state: State) => state.counts.Plums)
const total = Store.selector(Schema.Finite, (state: State) => state.total)
const history = Store.selector(Schema.Array(Entry), (state: State) => state.history)
const empty = Store.selector(Schema.Boolean, (state: State) => state.history.length === 0)

export class CounterStore extends Store.Tag<CounterStore>()("counters/CounterStore", {
  state: State,
  initialState,
  actions: { changed, resetAll },
  selectors: { apples, pears, plums, total, history, empty },
}) {}
