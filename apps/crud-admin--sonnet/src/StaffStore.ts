import { Schema } from "effect"
import { Store } from "spar"

export const Person = Schema.Struct({
  id: Schema.Int,
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

export type Person = typeof Person.Type

const Draft = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  role: Schema.String,
})

type Draft = typeof Draft.Type

const FieldChange = Schema.Struct({
  field: Schema.Literals(["name", "email", "role"]),
  value: Schema.String,
})

type FieldChange = typeof FieldChange.Type

const State = Schema.Struct({
  people: Schema.Array(Person),
  nextId: Schema.Int,
  addDraft: Draft,
  addProblems: Schema.Array(Schema.String),
  editingId: Schema.Int,
  editDraft: Draft,
  editProblems: Schema.Array(Schema.String),
  removingId: Schema.Int,
})

type State = typeof State.Type

const emptyDraft: Draft = { name: "", email: "", role: "Engineer" }

const initialState: State = {
  people: [
    { id: 1, name: "Ada Lovelace", email: "ada@example.test", role: "Engineer" },
    { id: 2, name: "Grace Hopper", email: "grace@example.test", role: "Manager" },
    { id: 3, name: "Alan Turing", email: "alan@example.test", role: "Engineer" },
  ],
  nextId: 4,
  addDraft: emptyDraft,
  addProblems: [],
  editingId: 0,
  editDraft: emptyDraft,
  editProblems: [],
  removingId: 0,
}

const changed = (draft: Draft, change: FieldChange): Draft => ({
  ...draft,
  [change.field]: change.value,
})

const trimmed = (draft: Draft): Draft => ({
  name: draft.name.trim(),
  email: draft.email.trim(),
  role: draft.role,
})

const problemsOf = (draft: Draft, others: ReadonlyArray<Person>): ReadonlyArray<string> => {
  const required = [
    ...(draft.name.trim().length === 0 ? ["Name is required"] : []),
    ...(draft.email.includes("@") ? [] : ["Email must contain @"]),
  ]
  const taken = others.some(
    (other) => other.email.toLowerCase() === draft.email.trim().toLowerCase(),
  )

  return required.length === 0 && taken ? ["That email is already on the list"] : required
}

const nameOf = (state: State, id: number): string =>
  state.people.find((person) => person.id === id)?.name ?? ""

export class StaffStore extends Store.Tag<StaffStore>()("staff/StaffStore", {
  state: State,
  initialState,
  actions: {
    addFieldChanged: Store.action(FieldChange, (state: State, change: FieldChange): State => ({
      ...state,
      addDraft: changed(state.addDraft, change),
    })),
    addSubmitted: Store.action(Schema.Void, (state: State): State => {
      const problems = problemsOf(state.addDraft, state.people)

      return problems.length > 0
        ? { ...state, addProblems: problems }
        : {
            ...state,
            people: [...state.people, { id: state.nextId, ...trimmed(state.addDraft) }],
            nextId: state.nextId + 1,
            addDraft: emptyDraft,
            addProblems: [],
          }
    }),
    editOpened: Store.action(Schema.Int, (state: State, id: number): State => {
      const found = state.people.find((person) => person.id === id)

      return found === undefined
        ? state
        : {
            ...state,
            editingId: id,
            editDraft: { name: found.name, email: found.email, role: found.role },
            editProblems: [],
          }
    }),
    editFieldChanged: Store.action(FieldChange, (state: State, change: FieldChange): State => ({
      ...state,
      editDraft: changed(state.editDraft, change),
    })),
    editSaved: Store.action(Schema.Void, (state: State): State => {
      const problems = problemsOf(
        state.editDraft,
        state.people.filter((person) => person.id !== state.editingId),
      )

      return problems.length > 0
        ? { ...state, editProblems: problems }
        : {
            ...state,
            people: state.people.map((person) =>
              person.id === state.editingId
                ? { id: person.id, ...trimmed(state.editDraft) }
                : person,
            ),
            editingId: 0,
            editProblems: [],
          }
    }),
    editClosed: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      editingId: 0,
      editProblems: [],
    })),
    removeOpened: Store.action(Schema.Int, (state: State, id: number): State => ({
      ...state,
      removingId: id,
    })),
    removeConfirmed: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      people: state.people.filter((person) => person.id !== state.removingId),
      removingId: 0,
    })),
    removeClosed: Store.action(Schema.Void, (state: State): State => ({
      ...state,
      removingId: 0,
    })),
  },
  selectors: {
    people: Store.selector(Schema.Array(Person), (state: State) => state.people),
    count: Store.selector(Schema.String, (state: State) => String(state.people.length)),
    addName: Store.selector(Schema.String, (state: State) => state.addDraft.name),
    addEmail: Store.selector(Schema.String, (state: State) => state.addDraft.email),
    addRole: Store.selector(Schema.String, (state: State) => state.addDraft.role),
    addProblems: Store.selector(Schema.Array(Schema.String), (state: State) => state.addProblems),
    editing: Store.selector(Schema.Boolean, (state: State) => state.editingId !== 0),
    editName: Store.selector(Schema.String, (state: State) => state.editDraft.name),
    editEmail: Store.selector(Schema.String, (state: State) => state.editDraft.email),
    editRole: Store.selector(Schema.String, (state: State) => state.editDraft.role),
    editProblems: Store.selector(
      Schema.Array(Schema.String),
      (state: State) => state.editProblems,
    ),
    removing: Store.selector(Schema.Boolean, (state: State) => state.removingId !== 0),
    removeQuestion: Store.selector(
      Schema.String,
      (state: State) => `Remove ${nameOf(state, state.removingId)}?`,
    ),
  },
}) {}
