import { Schema } from "effect"
import { Store } from "spar"

export const Contact = Schema.Struct({
  id: Schema.Int,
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
  copy: Schema.NullOr(Contact),
  draft: Draft,
  nameProblem: Schema.Boolean,
  emailProblem: Schema.Boolean,
  saveStatus: Schema.String,
  renamingId: Schema.NullOr(Schema.Int),
  renameDraft: Schema.String,
  renameProblem: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = {
  contacts: [
    { id: 1, name: "Ada Lovelace", email: "ada@example.test", phone: "555-0101" },
    { id: 2, name: "Grace Hopper", email: "grace@example.test", phone: "555-0102" },
    { id: 3, name: "Alan Turing", email: "alan@example.test", phone: "555-0103" },
    { id: 4, name: "Katherine Johnson", email: "katherine@example.test", phone: "555-0104" },
  ],
  copy: null,
  draft: { name: "", email: "", phone: "" },
  nameProblem: false,
  emailProblem: false,
  saveStatus: "",
  renamingId: null,
  renameDraft: "",
  renameProblem: false,
}

const blank = (text: string): boolean => text.trim() === ""

const draftOf = (contact: Contact): Draft => ({
  name: contact.name,
  email: contact.email,
  phone: contact.phone,
})

const find = (state: State, id: number): Contact | undefined =>
  state.contacts.find((contact) => contact.id === id)

const noneSelected = (state: State): string | null =>
  state.copy === null ? "Select a contact first" : null

const noRename = (state: State): string | null =>
  state.renamingId === null ? "No contact is being renamed" : null

const saveDraft = (state: State, copy: Contact): State => {
  const nameProblem = blank(state.draft.name)
  const emailProblem = !state.draft.email.includes("@")

  return nameProblem || emailProblem
    ? { ...state, nameProblem, emailProblem, saveStatus: "" }
    : {
        ...state,
        copy: {
          ...copy,
          name: state.draft.name,
          email: state.draft.email,
          phone: state.draft.phone,
        },
        nameProblem: false,
        emailProblem: false,
        saveStatus: "Saved",
      }
}

const renamed = (state: State): State =>
  blank(state.renameDraft)
    ? { ...state, renameProblem: true }
    : {
        ...state,
        contacts: state.contacts.map((contact) =>
          contact.id === state.renamingId ? { ...contact, name: state.renameDraft.trim() } : contact,
        ),
        renamingId: null,
        renameDraft: "",
        renameProblem: false,
      }

export class ContactsStore extends Store.Tag<ContactsStore>()("contacts/Contacts", {
  state: State,
  initialState,
  actions: {
    selected: Store.action(Schema.Int, (state: State, id: number): State => {
      const contact = find(state, id)

      return contact === undefined
        ? state
        : {
            ...state,
            copy: contact,
            draft: draftOf(contact),
            nameProblem: false,
            emailProblem: false,
            saveStatus: "",
          }
    }),
    nameTyped: Store.action(Schema.String, (state: State, name: string): State => ({
      ...state,
      draft: { ...state.draft, name },
      saveStatus: "",
    })),
    emailTyped: Store.action(Schema.String, (state: State, email: string): State => ({
      ...state,
      draft: { ...state.draft, email },
      saveStatus: "",
    })),
    phoneTyped: Store.action(Schema.String, (state: State, phone: string): State => ({
      ...state,
      draft: { ...state.draft, phone },
      saveStatus: "",
    })),
    saved: Store.action(
      Schema.Void,
      (state: State): State => (state.copy === null ? state : saveDraft(state, state.copy)),
      noneSelected,
    ),
    discarded: Store.action(
      Schema.Void,
      (state: State): State =>
        state.copy === null
          ? state
          : {
              ...state,
              draft: draftOf(state.copy),
              nameProblem: false,
              emailProblem: false,
              saveStatus: "",
            },
      noneSelected,
    ),
    renameStarted: Store.action(Schema.Int, (state: State, id: number): State => {
      const contact = find(state, id)

      return contact === undefined
        ? state
        : { ...state, renamingId: id, renameDraft: contact.name, renameProblem: false }
    }),
    renameDraftChanged: Store.action(Schema.String, (state: State, text: string): State => ({
      ...state,
      renameDraft: text,
    })),
    renameSaved: Store.action(Schema.Void, renamed, noRename),
    renameCancelled: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, renamingId: null, renameProblem: false }),
    ),
  },
  selectors: {
    contacts: Store.selector(Schema.Array(Contact), (state: State) => state.contacts),
    selectedId: Store.selector(Schema.NullOr(Schema.Int), (state: State) =>
      state.copy === null ? null : state.copy.id,
    ),
    copy: Store.selector(Schema.NullOr(Contact), (state: State) => state.copy),
    draftName: Store.selector(Schema.String, (state: State) => state.draft.name),
    draftEmail: Store.selector(Schema.String, (state: State) => state.draft.email),
    draftPhone: Store.selector(Schema.String, (state: State) => state.draft.phone),
    nameProblem: Store.selector(Schema.Boolean, (state: State) => state.nameProblem),
    emailProblem: Store.selector(Schema.Boolean, (state: State) => state.emailProblem),
    saveStatus: Store.selector(Schema.String, (state: State) => state.saveStatus),
    renamingId: Store.selector(Schema.NullOr(Schema.Int), (state: State) => state.renamingId),
    renameDraft: Store.selector(Schema.String, (state: State) => state.renameDraft),
    renameProblem: Store.selector(Schema.Boolean, (state: State) => state.renameProblem),
  },
}) {}
