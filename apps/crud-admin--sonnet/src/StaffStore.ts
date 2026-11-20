import { Schema } from "effect"
import { Store } from "spar"
import { problemsOf } from "./domain.ts"

const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

const Draft = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

const State = Schema.Struct({
  people: Schema.Array(Person),
  nextId: Schema.Int,
})

type State = typeof State.Type

const initialState: State = {
  people: [
    { id: 1, name: "Ada Lovelace", email: "ada@example.test", role: "Engineer" },
    { id: 2, name: "Grace Hopper", email: "grace@example.test", role: "Manager" },
    { id: 3, name: "Alan Turing", email: "alan@example.test", role: "Engineer" },
  ],
  nextId: 4,
}

export class StaffStore extends Store.Tag<StaffStore>()("staff/Staff", {
  state: State,
  initialState,
  actions: {
    added: Store.action(
      Draft,
      (state: State, draft): State => ({
        people: [...state.people, { id: state.nextId, ...draft }],
        nextId: state.nextId + 1,
      }),
      (state: State, draft) => problemsOf(state.people, draft, null)[0] ?? null,
    ),
    updated: Store.action(
      Person,
      (state: State, changed): State => ({
        ...state,
        people: state.people.map((person) => (person.id === changed.id ? changed : person)),
      }),
      (state: State, changed) => problemsOf(state.people, changed, changed.id)[0] ?? null,
    ),
    removed: Store.action(
      Schema.Int,
      (state: State, id: number): State => ({
        ...state,
        people: state.people.filter((person) => person.id !== id),
      }),
    ),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.Int, (state: State) => state.people.length),
  },
}) {}
