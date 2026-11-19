import { Effect, Schema, pipe } from "effect"
import { Dialog } from "@spar/ui"
import { Form, Props, Reactive, UiState, View } from "spar"
import { Draft, Person, StaffStore, problemsOf, roleOf } from "./StaffStore.ts"
import {
  EditPersonView,
  PersonRowView,
  ProblemLineView,
  RemovePersonView,
  StaffView,
} from "./StaffView.tsx"

const rejected = (found: ReadonlyArray<string>) =>
  new Form.Rejected({ message: found.join(". "), fields: {} })

const EditPerson = View.taking(
  { id: Schema.Int, person: Props.Reactive(Person), onClose: Props.Action },
  Effect.fnUntraced(function* ({ id, person, onClose }) {
    const store = yield* StaffStore
    const initial = yield* person.get
    const form = yield* Form.make(Draft, {
      name: initial.name,
      email: initial.email,
      role: initial.role,
    })

    const save = (draft: Draft) =>
      Effect.gen(function* () {
        const people = yield* store.select.people.get
        const found = problemsOf(
          draft,
          people.filter((other) => other.id !== id),
        )

        if (found.length > 0) {
          yield* store.commands.editProblemsSet(found)
          return yield* Effect.fail(rejected(found))
        }

        yield* store.commands.edited({
          id,
          name: draft.name.trim(),
          email: draft.email.trim(),
          role: roleOf(draft.role),
        })
      })

    return {
      idPrefix: `edit-${id}`,
      name: form.field("name"),
      email: form.field("email"),
      role: form.field("role"),
      problems: yield* pipe(
        store.select.editProblems,
        Reactive.mapBy((text: string) => text, ProblemLineView, (text) => ({ text })),
      ),
      onSave: form.submitThen(save, onClose),
      onCancel: onClose,
    }
  }),
)(EditPersonView)

const RemovePerson = View.taking(
  { id: Schema.Int, name: Props.Reactive(Schema.String), onClose: Props.Action },
  Effect.fnUntraced(function* ({ id, name, onClose }) {
    const store = yield* StaffStore

    return {
      name,
      onCancel: onClose,
      onRemove: [onClose, store.commands.removed(id)],
    }
  }),
)(RemovePersonView)

const PersonRow = View.taking(
  { person: Props.Reactive(Person) },
  Effect.fnUntraced(function* ({ person }) {
    const store = yield* StaffStore
    const editing = yield* UiState.make("editing", Schema.Boolean, false)
    const removing = yield* UiState.make("removing", Schema.Boolean, false)
    const current = yield* person.get
    const closeEditing = UiState.set(editing, false)
    const closeRemoving = UiState.set(removing, false)

    return {
      name: Reactive.map(person, (now) => now.name),
      email: Reactive.map(person, (now) => now.email),
      role: Reactive.map(person, (now) => now.role),
      onEdit: [UiState.set(editing, true), store.commands.editProblemsSet([])],
      onAskRemove: UiState.set(removing, true),
      editDialog: yield* pipe(
        editing,
        Reactive.when(
          Dialog(
            { id: `edit-${current.id}`, title: "Edit person" },
            View.child(EditPerson, { id: current.id, person, onClose: closeEditing }),
          ),
          { onClose: closeEditing },
        ),
      ),
      removeDialog: yield* pipe(
        removing,
        Reactive.when(
          Dialog(
            { id: `remove-${current.id}`, title: "Remove person" },
            View.child(RemovePerson, {
              id: current.id,
              name: Reactive.map(person, (now) => now.name),
              onClose: closeRemoving,
            }),
          ),
          { onClose: closeRemoving },
        ),
      ),
    }
  }),
)(PersonRowView)

export const Staff = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* StaffStore
    const form = yield* Form.make(Draft, { name: "", email: "", role: "Engineer" })

    const submit = (draft: Draft) =>
      Effect.gen(function* () {
        const people = yield* store.select.people.get
        const found = problemsOf(draft, people)

        if (found.length > 0) {
          yield* store.commands.addProblemsSet(found)
          return yield* Effect.fail(rejected(found))
        }

        yield* store.commands.added({
          name: draft.name.trim(),
          email: draft.email.trim(),
          role: roleOf(draft.role),
        })
      })

    return {
      count: store.select.count,
      rows: yield* pipe(
        store.select.people,
        Reactive.mapBy(
          (person: Person) => String(person.id),
          PersonRow,
          (person) => ({ person }),
        ),
      ),
      name: form.field("name"),
      email: form.field("email"),
      role: form.field("role"),
      problems: yield* pipe(
        store.select.addProblems,
        Reactive.mapBy((text: string) => text, ProblemLineView, (text) => ({ text })),
      ),
      onSubmit: form.submitThen(submit, form.reset),
    }
  }),
)(StaffView)
