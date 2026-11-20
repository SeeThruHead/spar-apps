import { Schema } from "effect"
import { Store } from "spar"

export const Role = Schema.Literals(["Engineer", "Manager", "Designer"])

export type Role = typeof Role.Type

export const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  email: Schema.String,
  role: Role,
})

export type Person = typeof Person.Type

export const Draft = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Role,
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

const roles: ReadonlyArray<Role> = ["Engineer", "Manager", "Designer"]

export const roleOf = (text: string): Role => roles.find((role) => role === text) ?? "Engineer"

export const noPerson = 0

export const draftOf = (typed: {
  readonly name: string
  readonly email: string
  readonly role: string
}): Draft => ({
  name: typed.name.trim(),
  email: typed.email.trim(),
  role: roleOf(typed.role),
})

const sameEmail = (left: string, right: string): boolean =>
  left.toLowerCase() === right.toLowerCase()

export const problemsOf = (
  people: ReadonlyArray<Person>,
  draft: Draft,
  ownId: number,
): Array<string> => [
  ...(draft.name === "" ? ["Name is required"] : []),
  ...(draft.email.includes("@") ? [] : ["Email must contain @"]),
  ...(people.some((person) => person.id !== ownId && sameEmail(person.email, draft.email))
    ? ["That email is already on the list"]
    : []),
]

export class StaffStore extends Store.Tag<StaffStore>()("staff/Staff", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Draft, (state: State, draft): State => ({
      people: [...state.people, { id: state.nextId, ...draft }],
      nextId: state.nextId + 1,
    })),
    updated: Store.action(Person, (state: State, person): State => ({
      ...state,
      people: state.people.map((existing) => (existing.id === person.id ? person : existing)),
    })),
    removed: Store.action(Schema.Int, (state: State, id): State => ({
      ...state,
      people: state.people.filter((person) => person.id !== id),
    })),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.Int, (state: State) => state.people.length),
  },
}) {}
