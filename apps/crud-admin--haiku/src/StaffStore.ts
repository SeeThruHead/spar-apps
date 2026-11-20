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

export const EditedPayload = Schema.Struct({
  id: Schema.Int,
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

export const problemsOf = (
  name: string,
  email: string,
  others: ReadonlyArray<Person>,
): ReadonlyArray<string> => {
  const nameProblem = name.trim() === "" ? ["Name is required"] : []
  const emailValid = email.includes("@")
  const emailProblem = emailValid ? [] : ["Email must contain @"]
  const wanted = email.trim().toLowerCase()
  const duplicate =
    emailValid && others.some((person) => person.email.toLowerCase() === wanted)
      ? ["That email is already on the list"]
      : []

  return [...nameProblem, ...emailProblem, ...duplicate]
}

export class StaffStore extends Store.Tag<StaffStore>()("staff/Staff", {
  state: State,
  initialState,
  actions: {
    added: Store.action(Draft, (state: State, draft): State => ({
      people: [...state.people, { id: state.nextId, ...draft }],
      nextId: state.nextId + 1,
    })),
    edited: Store.action(EditedPayload, (state: State, edited): State => ({
      ...state,
      people: state.people.map((person) => (person.id === edited.id ? edited : person)),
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
