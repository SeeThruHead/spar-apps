import { Schema } from "effect"
import { Store } from "spar"

export const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export type Person = typeof Person.Type

const State = Schema.Struct({
  people: Schema.Array(Person),
  nextId: Schema.Int,
})

type State = typeof State.Type

const initialState: State = {
  nextId: 4,
  people: [
    { id: 1, name: "Ada Lovelace", email: "ada@example.test", role: "Engineer" },
    { id: 2, name: "Grace Hopper", email: "grace@example.test", role: "Manager" },
    { id: 3, name: "Alan Turing", email: "alan@example.test", role: "Engineer" },
  ],
}

const Added = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export class StaffStore extends Store.Tag<StaffStore>()("crud-admin/Staff", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Added, (state: State, person): State => ({
      nextId: state.nextId + 1,
      people: [...state.people, { id: state.nextId, ...person }],
    })),
    edited: Store.action(Person, (state: State, edit): State => ({
      ...state,
      people: state.people.map((person) => (person.id === edit.id ? edit : person)),
    })),
    removed: Store.action(Schema.Int, (state: State, id): State => ({
      ...state,
      people: state.people.filter((person) => person.id !== id),
    })),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.String, (state: State) => String(state.people.length)),
  },
}) {}
