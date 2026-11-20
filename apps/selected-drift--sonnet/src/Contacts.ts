import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Contact, ContactsStore } from "./ContactsStore.ts"
import {
  AlertView,
  ContactsView,
  DetailView,
  DisplayView,
  EditView,
  PlaceholderView,
  RowView,
} from "./ContactsView.tsx"

const Display = View.taking(
  { id: Schema.String, contact: Props.Reactive(Contact) },
  Effect.fnUntraced(function* ({ id, contact }) {
    const store = yield* ContactsStore

    return {
      name: Reactive.map(contact, (now) => now.name),
      renameLabel: Reactive.map(contact, (now) => `Rename ${now.name}`),
      pressed: Reactive.map(store.select.selectedId, (now): "true" | "false" =>
        now === id ? "true" : "false",
      ),
      onSelect: store.commands.selected(id),
      onRename: store.commands.renameStarted(id),
    }
  }),
)(DisplayView)

const Edit = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* () {
    const store = yield* ContactsStore

    return {
      draft: store.select.renameDraft,
      errors: yield* pipe(
        store.select.renameErrors,
        Reactive.mapBy(
          (message: string) => message,
          AlertView,
          (message) => ({ text: message }),
        ),
      ),
      onDraft: store.commands.renameTyped,
      onSave: store.commands.renameSaved(),
      onCancel: store.commands.renameCancelled(),
    }
  }),
)(EditView)

const Row = View.taking(
  { id: Schema.String, contact: Props.Reactive(Contact) },
  Effect.fnUntraced(function* ({ id, contact }) {
    const store = yield* ContactsStore
    const renaming = Reactive.map(store.select.renamingId, (now) => now === id)

    return {
      email: Reactive.map(contact, (now) => now.email),
      display: yield* pipe(
        Reactive.map(renaming, (now): ReadonlyArray<string> => (now ? [] : [id])),
        Reactive.mapBy(
          (key: string) => key,
          Display,
          () => ({ id, contact }),
        ),
      ),
      editing: yield* pipe(
        Reactive.map(renaming, (now): ReadonlyArray<string> => (now ? [id] : [])),
        Reactive.mapBy(
          (key: string) => key,
          Edit,
          () => ({ id }),
        ),
      ),
    }
  }),
)(RowView)

const Detail = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* () {
    const store = yield* ContactsStore

    return {
      heading: store.select.heading,
      name: store.select.draftName,
      email: store.select.draftEmail,
      phone: store.select.draftPhone,
      errors: yield* pipe(
        store.select.errors,
        Reactive.mapBy(
          (message: string) => message,
          AlertView,
          (message) => ({ text: message }),
        ),
      ),
      status: store.select.status,
      onName: store.commands.nameTyped,
      onEmail: store.commands.emailTyped,
      onPhone: store.commands.phoneTyped,
      onSave: store.commands.saved(),
      onDiscard: store.commands.discarded(),
    }
  }),
)(DetailView)

export const Contacts = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactsStore

    return {
      rows: yield* pipe(
        store.select.contacts,
        Reactive.mapBy(
          (contact: Contact) => contact.id,
          Row,
          (contact, id) => ({ id, contact }),
        ),
      ),
      placeholder: yield* pipe(
        store.select.emptyKeys,
        Reactive.mapBy(
          (key: string) => key,
          PlaceholderView,
          () => ({ text: "Select a contact" }),
        ),
      ),
      detail: yield* pipe(
        store.select.detailKeys,
        Reactive.mapBy(
          (key: string) => key,
          Detail,
          (_key, id) => ({ id }),
        ),
      ),
    }
  }),
)(ContactsView)
