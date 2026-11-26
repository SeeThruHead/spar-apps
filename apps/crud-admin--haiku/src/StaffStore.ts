import { Schema } from "effect"
import { Store } from "spar"

export const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export type Person = typeof Person.Type

export const Details = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export type Details = typeof Details.Type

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

export const problemOf = (details: Details, others: ReadonlyArray<Person>): string => {
  const name = details.name.trim()
  const email = details.email.trim()
  const taken =
    email.includes("@") &&
    others.some((person) => person.email.trim().toLowerCase() === email.toLowerCase())

  return [
    name === "" ? "Name is required" : "",
    email.includes("@") ? "" : "Email must contain @",
    taken ? "That email is already on the list" : "",
  ]
    .filter((message) => message !== "")
    .join(". ")
}

export class StaffStore extends Store.Tag<StaffStore>()("staff/StaffStore", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Details, (state: State, details: Details): State => ({
      people: [...state.people, { id: state.nextId, ...details }],
      nextId: state.nextId + 1,
    })),
    edited: Store.action(Person, (state: State, person: Person): State => ({
      people: state.people.map((existing) => (existing.id === person.id ? person : existing)),
      nextId: state.nextId,
    })),
    removed: Store.action(Schema.Int, (state: State, id: number): State => ({
      people: state.people.filter((person) => person.id !== id),
      nextId: state.nextId,
    })),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.Int, (state: State) => state.people.length),
  },
}) {}
