import { Schema } from "effect"
import { Store } from "spar"

export const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export type Person = typeof Person.Type

export const Draft = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export type Draft = typeof Draft.Type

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
    added: Store.action(Draft, (state: State, draft: Draft): State => ({
      people: [...state.people, { id: state.nextId, ...draft }],
      nextId: state.nextId + 1,
    })),
    updated: Store.action(Person, (state: State, person: Person): State => ({
      ...state,
      people: state.people.map((other) => (other.id === person.id ? person : other)),
    })),
    removed: Store.action(Schema.Int, (state: State, id: number): State => ({
      ...state,
      people: state.people.filter((other) => other.id !== id),
    })),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.String, (state: State) => String(state.people.length)),
  },
}) {}

export const draftOf = (name: string, email: string, role: string): Draft => ({
  name: name.trim(),
  email: email.trim(),
  role,
})

const taken = (people: ReadonlyArray<Person>, email: string, ownId: number): boolean =>
  people.some((other) => other.id !== ownId && other.email.toLowerCase() === email.toLowerCase())

export const problemsOf = (
  people: ReadonlyArray<Person>,
  draft: Draft,
  ownId: number,
): ReadonlyArray<string> => [
  ...(draft.name === "" ? ["Name is required"] : []),
  ...(draft.email.includes("@") ? [] : ["Email must contain @"]),
  ...(draft.email.includes("@") && taken(people, draft.email, ownId)
    ? ["That email is already on the list"]
    : []),
]
