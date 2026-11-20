import { Effect, Schema, pipe } from "effect"
import { Dialog } from "@spar/ui"
import { Form, Props, Reactive, UiState, View } from "spar"
import { Person, StaffStore } from "./StaffStore.ts"
import {
  EditPersonView,
  PersonRowView,
  RemovePersonView,
  StaffView,
} from "./StaffView.tsx"

const Draft = Schema.Struct({
  name: Schema.String.check(
    Schema.makeFilter((name) => name.trim().length > 0 || "Name is required"),
  ),
  email: Schema.String.check(
    Schema.makeFilter((email) => email.includes("@") || "Email must contain @"),
  ),
})

const TAKEN = "That email is already on the list"

const DialogState = Schema.Struct({
  kind: Schema.Literals(["none", "editing", "removing"]),
  id: Schema.Int,
})

type DialogState = typeof DialogState.Type

const closed: DialogState = { kind: "none", id: 0 }

const dialogAt = (kind: DialogState["kind"], id: number): DialogState => ({ kind, id })

const taken = (people: ReadonlyArray<Person>, email: string, except: number): boolean =>
  people.some((person) => person.id !== except && person.email === email)

const nameOf = (people: ReadonlyArray<Person>, id: number): string =>
  people.find((person) => person.id === id)?.name ?? ""

const EditPerson = View.taking(
  { id: Props.Reactive(Schema.Int), onClose: Props.Action },
  Effect.fnUntraced(function* ({ id, onClose }) {
    const store = yield* StaffStore
    const current = yield* id.get
    const people = yield* store.select.people.get
    const found = people.find((person) => person.id === current)
    const form = yield* Form.make(Draft, { name: found?.name ?? "", email: found?.email ?? "" })
    const role = yield* UiState.make("role", Schema.String, found?.role ?? "Engineer")

    return {
      name: form.field("name"),
      email: form.field("email"),
      role,
      onRole: (value: string) => UiState.set(role, value),
      busy: form.submitting,
      onSave: form.submitThen(
        ({ name, email }) =>
          Effect.gen(function* () {
            const all = yield* store.select.people.get
            const chosen = yield* role.get
            if (taken(all, email, current)) {
              return yield* Effect.fail(
                new Form.Rejected({ message: TAKEN, fields: { email: TAKEN } }),
              )
            }
            yield* store.commands.edited({ id: current, name: name.trim(), email, role: chosen })
          }),
        onClose,
      ),
      onCancel: onClose,
    }
  }),
)(EditPersonView)

const RemovePerson = View.taking(
  { id: Props.Reactive(Schema.Int), onClose: Props.Action },
  Effect.fnUntraced(function* ({ id, onClose }) {
    const store = yield* StaffStore
    const current = yield* id.get

    return {
      question: Reactive.map(store.select.people, (all) => `Remove ${nameOf(all, current)}?`),
      onRemove: [store.commands.removed(current), onClose],
      onCancel: onClose,
    }
  }),
)(RemovePersonView)

export const Staff = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StaffStore
    const dialog = yield* UiState.make("dialog", DialogState, closed)
    const role = yield* UiState.make("role", Schema.String, "Engineer")
    const form = yield* Form.make(Draft, { name: "", email: "" })
    const close = UiState.set(dialog, closed)

    const rows = yield* pipe(
      store.select.people,
      Reactive.mapBy(
        (person: Person) => String(person.id),
        PersonRowView,
        (person, key) => ({
          name: Reactive.map(person, (now) => now.name),
          email: Reactive.map(person, (now) => now.email),
          role: Reactive.map(person, (now) => now.role),
          editLabel: Reactive.map(person, (now) => `Edit ${now.name}`),
          removeLabel: Reactive.map(person, (now) => `Remove ${now.name}`),
          onEdit: UiState.set(dialog, dialogAt("editing", Number(key))),
          onRemove: UiState.set(dialog, dialogAt("removing", Number(key))),
        }),
      ),
    )

    const editing = yield* pipe(
      Reactive.map(dialog, (now) => now.kind === "editing"),
      Reactive.when(
        Dialog(
          { id: "edit-person", title: "Edit person" },
          View.child(EditPerson, { id: Reactive.map(dialog, (now) => now.id), onClose: close }),
        ),
        { onClose: close },
      ),
    )

    const removing = yield* pipe(
      Reactive.map(dialog, (now) => now.kind === "removing"),
      Reactive.when(
        Dialog(
          { id: "remove-person", title: "Remove person" },
          View.child(RemovePerson, { id: Reactive.map(dialog, (now) => now.id), onClose: close }),
        ),
        { onClose: close },
      ),
    )

    return {
      count: store.select.count,
      rows,
      name: form.field("name"),
      email: form.field("email"),
      role,
      onRole: (value: string) => UiState.set(role, value),
      busy: form.submitting,
      onAdd: form.submitThen(
        ({ name, email }) =>
          Effect.gen(function* () {
            const people = yield* store.select.people.get
            const chosen = yield* role.get
            if (taken(people, email, -1)) {
              return yield* Effect.fail(
                new Form.Rejected({ message: TAKEN, fields: { email: TAKEN } }),
              )
            }
            yield* store.commands.added({ name: name.trim(), email, role: chosen })
          }),
        [form.reset, UiState.set(role, "Engineer")],
      ),
      editing,
      removing,
    }
  }),
)(StaffView)
