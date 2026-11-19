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

const NewPerson = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Role,
})

export const Draft = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export type Draft = typeof Draft.Type

const Problems = Schema.Array(Schema.String)

const State = Schema.Struct({
  people: Schema.Array(Person),
  nextId: Schema.Int,
  addProblems: Problems,
  editProblems: Problems,
})

type State = typeof State.Type

const initialState: State = {
  people: [
    { id: 1, name: "Ada Lovelace", email: "ada@example.test", role: "Engineer" },
    { id: 2, name: "Grace Hopper", email: "grace@example.test", role: "Manager" },
    { id: 3, name: "Alan Turing", email: "alan@example.test", role: "Engineer" },
  ],
  nextId: 4,
  addProblems: [],
  editProblems: [],
}

export const roleOf = (value: string): Role => (Schema.is(Role)(value) ? value : "Engineer")

export const problemsOf = (
  draft: Draft,
  others: ReadonlyArray<Person>,
): ReadonlyArray<string> => {
  const name = draft.name.trim()
  const email = draft.email.trim()

  return [
    ...(name === "" ? ["Name is required"] : []),
    ...(email.includes("@") ? [] : ["Email must contain @"]),
    ...(others.some((person) => person.email.toLowerCase() === email.toLowerCase())
      ? ["That email is already on the list"]
      : []),
  ]
}

export class StaffStore extends Store.Tag<StaffStore>()("staff/Staff", {
  state: State,
  initialState,
  actions: {
    added: Store.action(NewPerson, (state: State, draft): State => ({
      ...state,
      people: [...state.people, { id: state.nextId, ...draft }],
      nextId: state.nextId + 1,
      addProblems: [],
    })),
    edited: Store.action(Person, (state: State, person): State => ({
      ...state,
      people: state.people.map((other) => (other.id === person.id ? person : other)),
      editProblems: [],
    })),
    removed: Store.action(Schema.Int, (state: State, id): State => ({
      ...state,
      people: state.people.filter((other) => other.id !== id),
    })),
    addProblemsSet: Store.action(Problems, (state: State, problems): State => ({
      ...state,
      addProblems: problems,
    })),
    editProblemsSet: Store.action(Problems, (state: State, problems): State => ({
      ...state,
      editProblems: problems,
    })),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.String, (state: State) => String(state.people.length)),
    addProblems: Store.selector(Problems, (state: State) => state.addProblems),
    editProblems: Store.selector(Problems, (state: State) => state.editProblems),
  },
}) {}
