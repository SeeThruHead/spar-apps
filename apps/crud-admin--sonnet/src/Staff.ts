import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { Dialog } from "@spar/ui"
import { type Person, StaffStore } from "./StaffStore.ts"
import {
  AddPersonView,
  AlertView,
  EditPersonView,
  LineView,
  PersonRowView,
  RemovePersonView,
  StaffView,
} from "./StaffView.tsx"

const AddPerson = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StaffStore
    const lines = yield* pipe(
      store.select.addProblems,
      Reactive.mapBy(
        (message: string) => message,
        LineView,
        (message) => ({ text: message }),
      ),
    )

    return {
      name: store.select.addName,
      email: store.select.addEmail,
      isEngineer: Reactive.map(store.select.addRole, (role) => role === "Engineer"),
      isManager: Reactive.map(store.select.addRole, (role) => role === "Manager"),
      isDesigner: Reactive.map(store.select.addRole, (role) => role === "Designer"),
      onName: (value: string) => store.commands.addFieldChanged({ field: "name", value }),
      onEmail: (value: string) => store.commands.addFieldChanged({ field: "email", value }),
      onRole: (value: string) => store.commands.addFieldChanged({ field: "role", value }),
      alert: yield* pipe(
        Reactive.map(store.select.addProblems, (problems) => problems.length > 0),
        Reactive.when(AlertView, { lines }),
      ),
      onSubmit: store.commands.addSubmitted(),
    }
  }),
)(AddPersonView)

const EditPerson = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StaffStore
    const lines = yield* pipe(
      store.select.editProblems,
      Reactive.mapBy(
        (message: string) => message,
        LineView,
        (message) => ({ text: message }),
      ),
    )

    return {
      name: store.select.editName,
      email: store.select.editEmail,
      isEngineer: Reactive.map(store.select.editRole, (role) => role === "Engineer"),
      isManager: Reactive.map(store.select.editRole, (role) => role === "Manager"),
      isDesigner: Reactive.map(store.select.editRole, (role) => role === "Designer"),
      onName: (value: string) => store.commands.editFieldChanged({ field: "name", value }),
      onEmail: (value: string) => store.commands.editFieldChanged({ field: "email", value }),
      onRole: (value: string) => store.commands.editFieldChanged({ field: "role", value }),
      alert: yield* pipe(
        Reactive.map(store.select.editProblems, (problems) => problems.length > 0),
        Reactive.when(AlertView, { lines }),
      ),
      onSave: store.commands.editSaved(),
      onCancel: store.commands.editClosed(),
    }
  }),
)(EditPersonView)

const RemovePerson = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StaffStore

    return {
      question: store.select.removeQuestion,
      onRemove: store.commands.removeConfirmed(),
      onCancel: store.commands.removeClosed(),
    }
  }),
)(RemovePersonView)

export const Staff = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StaffStore

    return {
      count: store.select.count,
      rows: yield* pipe(
        store.select.people,
        Reactive.mapBy(
          (person: Person) => String(person.id),
          PersonRowView,
          (person, id) => ({
            name: Reactive.map(person, (now) => now.name),
            email: Reactive.map(person, (now) => now.email),
            role: Reactive.map(person, (now) => now.role),
            editLabel: Reactive.map(person, (now) => `Edit ${now.name}`),
            removeLabel: Reactive.map(person, (now) => `Remove ${now.name}`),
            onEdit: store.commands.editOpened(Number(id)),
            onRemove: store.commands.removeOpened(Number(id)),
          }),
        ),
      ),
      add: yield* View.child(AddPerson, {}),
      editDialog: yield* pipe(
        store.select.editing,
        Reactive.when(Dialog({ id: "edit", title: "Edit person" }, View.child(EditPerson, {})), {
          onClose: store.commands.editClosed(),
        }),
      ),
      removeDialog: yield* pipe(
        store.select.removing,
        Reactive.when(
          Dialog({ id: "remove", title: "Remove person" }, View.child(RemovePerson, {})),
          { onClose: store.commands.removeClosed() },
        ),
      ),
    }
  }),
)(StaffView)
