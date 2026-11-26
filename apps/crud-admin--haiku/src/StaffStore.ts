import { Schema } from "effect"
import { Store } from "spar"

export const Role = Schema.Union([
  Schema.Literal("Engineer"),
  Schema.Literal("Manager"),
  Schema.Literal("Designer"),
])

export type Role = typeof Role.Type

export const roles: ReadonlyArray<Role> = ["Engineer", "Manager", "Designer"]

export const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  email: Schema.String,
  role: Role,
})

export type Person = typeof Person.Type

export const NewPerson = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Role,
})

export type NewPerson = typeof NewPerson.Type

export const NAME_REQUIRED = "Name is required"
export const EMAIL_NEEDS_AT = "Email must contain @"
export const DUPLICATE = "That email is already on the list"

export const Draft = Schema.Struct({
  name: Schema.String.check(Schema.makeFilter((text) => text.trim().length > 0 || NAME_REQUIRED)),
  email: Schema.String.check(Schema.makeFilter((text) => text.includes("@") || EMAIL_NEEDS_AT)),
  role: Schema.String,
})

export type Draft = typeof Draft.Type

// The form keeps the role as the text the select shows; this turns it back into a Role.
export const asRole = (text: string): Role => roles.find((role) => role === text) ?? "Engineer"

export const takenBy = (
  people: ReadonlyArray<Person>,
  email: string,
  exceptId: number,
): boolean =>
  people.some(
    (person) =>
      person.id !== exceptId && person.email.trim().toLowerCase() === email.trim().toLowerCase(),
  )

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

export class StaffStore extends Store.Tag<StaffStore>()("staff/People", {
  state: State,
  initialState,
  actions: {
    added: Store.action(NewPerson, (state: State, payload: NewPerson): State => ({
      people: [...state.people, { id: state.nextId, ...payload }],
      nextId: state.nextId + 1,
    })),
    edited: Store.action(Person, (state: State, edited: Person): State => ({
      ...state,
      people: state.people.map((person) => (person.id === edited.id ? edited : person)),
    })),
    removed: Store.action(Schema.Int, (state: State, id: number): State => ({
      ...state,
      people: state.people.filter((person) => person.id !== id),
    })),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.Int, (state: State) => state.people.length),
  },
}) {}
