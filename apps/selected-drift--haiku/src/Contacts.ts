import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Contact, ContactsStore } from "./ContactsStore.ts"
import {
  AlertView,
  ContactFormView,
  ContactRowView,
  ContactsView,
  DetailView,
  EditItemView,
  NoteView,
  ReadItemView,
  alertFields,
  editFields,
  noteFields,
  readFields,
} from "./ContactsView.tsx"

const Alert = View.taking(alertFields, (outer) => Effect.succeed(outer))(AlertView)

const Note = View.taking(noteFields, (outer) => Effect.succeed(outer))(NoteView)

const ReadItem = View.taking(readFields, (outer) => Effect.succeed(outer))(ReadItemView)

const EditItem = View.taking(editFields, (outer) => Effect.succeed(outer))(EditItemView)

const rowFields = {
  id: Schema.Int,
  contact: Props.Reactive(Contact),
}

const ContactRow = View.taking(
  rowFields,
  Effect.fnUntraced(function* ({ id, contact }) {
    const store = yield* ContactsStore
    const renaming = Reactive.map(store.select.renamingId, (now) => now === id)
    const reading = Reactive.map(renaming, (now) => !now)
    const nameAlert = yield* pipe(
      store.select.renameProblem,
      Reactive.when(Alert, { text: "Name is required" }),
    )
    const display = yield* pipe(
      reading,
      Reactive.when(ReadItem, {
        name: Reactive.map(contact, (now) => now.name),
        pressed: Reactive.map(store.select.selectedId, (selected) => String(selected === id)),
        renameLabel: Reactive.map(contact, (now) => `Rename ${now.name}`),
        onSelect: store.commands.selected(id),
        onRename: store.commands.renameStarted(id),
      }),
    )
    const editing = yield* pipe(
      renaming,
      Reactive.when(EditItem, {
        draft: store.select.renameDraft,
        alert: nameAlert,
        onDraft: store.commands.renameDraftChanged,
        onSave: store.commands.renameSaved(),
        onCancel: store.commands.renameCancelled(),
      }),
    )

    return {
      display,
      editing,
      email: Reactive.map(contact, (now) => now.email),
    }
  }),
)(ContactRowView)

const ContactForm = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactsStore
    const nameAlert = yield* pipe(
      store.select.nameProblem,
      Reactive.when(Alert, { text: "Name is required" }),
    )
    const emailAlert = yield* pipe(
      store.select.emailProblem,
      Reactive.when(Alert, { text: "Email must contain @" }),
    )

    return {
      heading: Reactive.map(store.select.copy, (copy) => copy?.name ?? ""),
      name: store.select.draftName,
      email: store.select.draftEmail,
      phone: store.select.draftPhone,
      nameAlert,
      emailAlert,
      status: store.select.saveStatus,
      onName: store.commands.nameTyped,
      onEmail: store.commands.emailTyped,
      onPhone: store.commands.phoneTyped,
      onSave: store.commands.saved(),
      onDiscard: store.commands.discarded(),
    }
  }),
)(ContactFormView)

const DetailPanel = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactsStore
    const none = Reactive.map(store.select.copy, (copy) => copy === null)
    const some = Reactive.map(store.select.copy, (copy) => copy !== null)
    const placeholder = yield* pipe(none, Reactive.when(Note, { text: "Select a contact" }))
    const editor = yield* pipe(some, Reactive.when(ContactForm, {}))

    return { placeholder, editor }
  }),
)(DetailView)

export const Contacts = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* ContactsStore
    const rows = yield* pipe(
      store.select.contacts,
      Reactive.mapBy(
        (contact: Contact) => String(contact.id),
        ContactRow,
        (contact, key) => ({ id: Number(key), contact }),
      ),
    )
    const detail = yield* View.child(DetailPanel, {})

    return { rows, detail }
  }),
)(ContactsView)
