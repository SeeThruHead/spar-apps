import { Schema } from "effect"
import { Store } from "spar"

export const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export type Person = typeof Person.Type

const Details = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

const State = Schema.Struct({
  people: Schema.Array(Person),
})

type State = typeof State.Type

const initialState: State = {
  people: [
    { id: 1, name: "Ada Lovelace", email: "ada@example.test", role: "Engineer" },
    { id: 2, name: "Grace Hopper", email: "grace@example.test", role: "Manager" },
    { id: 3, name: "Alan Turing", email: "alan@example.test", role: "Engineer" },
  ],
}

const nextId = (people: ReadonlyArray<Person>): number =>
  people.reduce((top, person) => Math.max(top, person.id), 0) + 1

export type Draft = { readonly name: string; readonly email: string }

export type Problems = { readonly name: string; readonly email: string }

const emailProblem = (email: string, others: ReadonlyArray<Person>): string => {
  const trimmed = email.trim()
  if (!trimmed.includes("@")) return "Email must contain @"
  if (others.some((person) => person.email === trimmed)) return "That email is already on the list"
  return ""
}

export const problemsOf = (draft: Draft, others: ReadonlyArray<Person>): Problems => ({
  name: draft.name.trim() === "" ? "Name is required" : "",
  email: emailProblem(draft.email, others),
})

export class StaffStore extends Store.Tag<StaffStore>()("staff/Staff", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Details, (state: State, details): State => ({
      people: [...state.people, { id: nextId(state.people), ...details }],
    })),
    edited: Store.action(Person, (state: State, person): State => ({
      people: state.people.map((existing) => (existing.id === person.id ? person : existing)),
    })),
    removed: Store.action(Schema.Int, (state: State, id): State => ({
      people: state.people.filter((person) => person.id !== id),
    })),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.Int, (state: State) => state.people.length),
  },
}) {}
