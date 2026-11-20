import { Schema } from "effect"
import { Store } from "spar"

export const Contact = Schema.Struct({
  id: Schema.String,
  name: Schema.String,
  email: Schema.String,
  phone: Schema.String,
})

export type Contact = typeof Contact.Type

const Draft = Schema.Struct({
  name: Schema.String,
  email: Schema.String,
  phone: Schema.String,
})

type Draft = typeof Draft.Type

const State = Schema.Struct({
  contacts: Schema.Array(Contact),
  selectedId: Schema.NullOr(Schema.String),
  copy: Schema.NullOr(Contact),
  draft: Draft,
  errors: Schema.Array(Schema.String),
  status: Schema.String,
  renamingId: Schema.NullOr(Schema.String),
  renameDraft: Schema.String,
  renameError: Schema.String,
})

type State = typeof State.Type

const emptyDraft: Draft = { name: "", email: "", phone: "" }

const initialState: State = {
  contacts: [
    { id: "ada", name: "Ada Lovelace", email: "ada@example.test", phone: "555-0101" },
    { id: "grace", name: "Grace Hopper", email: "grace@example.test", phone: "555-0102" },
    { id: "alan", name: "Alan Turing", email: "alan@example.test", phone: "555-0103" },
    {
      id: "katherine",
      name: "Katherine Johnson",
      email: "katherine@example.test",
      phone: "555-0104",
    },
  ],
  selectedId: null,
  copy: null,
  draft: emptyDraft,
  errors: [],
  status: "",
  renamingId: null,
  renameDraft: "",
  renameError: "",
}

const draftOf = (contact: Contact): Draft => ({
  name: contact.name,
  email: contact.email,
  phone: contact.phone,
})

const problems = (draft: Draft): ReadonlyArray<string> => [
  ...(draft.name.trim() === "" ? ["Name is required"] : []),
  ...(draft.email.includes("@") ? [] : ["Email must contain @"]),
]

const select = (state: State, id: string): State => {
  const found = state.contacts.find((contact) => contact.id === id)

  return found === undefined
    ? state
    : { ...state, selectedId: id, copy: found, draft: draftOf(found), errors: [], status: "" }
}

const save = (state: State): State => {
  const found = problems(state.draft)

  if (state.copy === null) return state
  if (found.length > 0) return { ...state, errors: found }

  return { ...state, errors: [], copy: { ...state.copy, ...state.draft }, status: "Saved" }
}

const discard = (state: State): State =>
  state.copy === null ? state : { ...state, draft: draftOf(state.copy), errors: [], status: "" }

const startRename = (state: State, id: string): State => {
  const found = state.contacts.find((contact) => contact.id === id)

  return found === undefined
    ? state
    : { ...state, renamingId: id, renameDraft: found.name, renameError: "" }
}

const saveRename = (state: State): State => {
  const name = state.renameDraft.trim()

  if (state.renamingId === null) return state
  if (name === "") return { ...state, renameError: "Name is required" }

  return {
    ...state,
    contacts: state.contacts.map((contact) =>
      contact.id === state.renamingId ? { ...contact, name } : contact,
    ),
    renamingId: null,
    renameDraft: "",
    renameError: "",
  }
}

const cancelRename = (state: State): State => ({
  ...state,
  renamingId: null,
  renameDraft: "",
  renameError: "",
})

export class ContactsStore extends Store.Tag<ContactsStore>()("contacts/Contacts", {
  state: State,
  initialState,
  actions: {
    selected: Store.action(Schema.String, (state: State, id: string): State => select(state, id)),
    nameTyped: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      draft: { ...state.draft, name },
      status: "",
    })),
    emailTyped: Store.action(Schema.String, (state: State, email: string): State => ({
      ...state,
      draft: { ...state.draft, email },
      status: "",
    })),
    phoneTyped: Store.action(Schema.String, (state: State, phone: string): State => ({
      ...state,
      draft: { ...state.draft, phone },
      status: "",
    })),
    saved: Store.action(Schema.Void, (state: State): State => save(state)),
    discarded: Store.action(Schema.Void, (state: State): State => discard(state)),
    renameStarted: Store.action(Schema.String, (state: State, id: string): State =>
      startRename(state, id),
    ),
    renameTyped: Store.action(Schema.String, (state: State, renameDraft: string): State => ({
      ...state,
      renameDraft,
    })),
    renameSaved: Store.action(Schema.Void, (state: State): State => saveRename(state)),
    renameCancelled: Store.action(Schema.Void, (state: State): State => cancelRename(state)),
  },
  selectors: {
    contacts: Store.selector(Schema.Array(Contact), (state: State) => state.contacts),
    selectedId: Store.selector(Schema.String, (state: State) => state.selectedId ?? ""),
    renamingId: Store.selector(Schema.String, (state: State) => state.renamingId ?? ""),
    renameDraft: Store.selector(Schema.String, (state: State) => state.renameDraft),
    renameErrors: Store.selector(Schema.Array(Schema.String), (state: State) =>
      state.renameError === "" ? [] : [state.renameError],
    ),
    detailKeys: Store.selector(Schema.Array(Schema.String), (state: State) =>
      state.copy === null ? [] : [state.copy.id],
    ),
    emptyKeys: Store.selector(Schema.Array(Schema.String), (state: State) =>
      state.copy === null ? ["none"] : [],
    ),
    heading: Store.selector(Schema.String, (state: State) => state.copy?.name ?? ""),
    draftName: Store.selector(Schema.String, (state: State) => state.draft.name),
    draftEmail: Store.selector(Schema.String, (state: State) => state.draft.email),
    draftPhone: Store.selector(Schema.String, (state: State) => state.draft.phone),
    errors: Store.selector(Schema.Array(Schema.String), (state: State) => state.errors),
    status: Store.selector(Schema.String, (state: State) => state.status),
  },
}) {}
