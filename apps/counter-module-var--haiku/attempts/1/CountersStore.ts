import { Schema } from "effect"
import { Store } from "spar"

const Tally = Schema.Struct({ name: Schema.String, count: Schema.Int })

type Tally = typeof Tally.Type

const Entry = Schema.Struct({ id: Schema.Int, text: Schema.String })

type Entry = typeof Entry.Type

const Change = Schema.Struct({ name: Schema.String, by: Schema.Int })

type Change = typeof Change.Type

const State = Schema.Struct({
  counts: Schema.Array(Tally),
  total: Schema.Int,
  history: Schema.Array(Entry),
  nextId: Schema.Int,
})

type State = typeof State.Type

export const countOf = (all: ReadonlyArray<Tally>, name: string): number =>
  all.find((counter) => counter.name === name)?.count ?? 0

const logged = (
  state: State,
  text: string,
  counts: ReadonlyArray<Tally>,
  total: number,
): State => ({
  counts,
  total,
  history: [{ id: state.nextId, text }, ...state.history].slice(0, 20),
  nextId: state.nextId + 1,
})

export class CountersStore extends Store.Tag<CountersStore>()("counters/Counters", {
  state: State,
  initialState: {
    counts: [
      { name: "Apples", count: 2 },
      { name: "Pears", count: 0 },
      { name: "Plums", count: 5 },
    ],
    total: 7,
    history: [],
    nextId: 1,
  },
  actions: {
    changed: Store.action(Change, (state: State, change: Change): State => {
      const counts = state.counts.map((counter) =>
        counter.name === change.name ? { ...counter, count: counter.count + change.by } : counter,
      )
      const now = countOf(counts, change.name)
      return logged(
        state,
        `${change.name} ${change.by > 0 ? "+1" : "-1"} (now ${now})`,
        counts,
        state.total + change.by,
      )
    }),
    resetAll: Store.action(Schema.Void, (state: State): State =>
      logged(
        state,
        "Reset all",
        state.counts.map((counter) => ({ ...counter, count: 0 })),
        state.total,
      ),
    ),
  },
  selectors: {
    counts: Store.selector(Schema.Array(Tally), (state: State) => state.counts),
    total: Store.selector(Schema.Int, (state: State) => state.total),
    history: Store.selector(Schema.Array(Entry), (state: State) => state.history),
    empty: Store.selector(Schema.Boolean, (state: State) => state.history.length === 0),
  },
}) {}
