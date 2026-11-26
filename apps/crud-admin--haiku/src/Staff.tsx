import { Effect, Schema, pipe } from "effect"
import { Events, For, Form, Props, Reactive, UiState, View, compose, withEffectProps, withHandlers, withStore, withUiState, withProps } from "spar"
import { Dialog, Select, SubmitButton, TextField } from "@spar/ui"
import { DUPLICATE, Draft, StaffStore, asRole, roles, takenBy } from "./StaffStore.ts"

const roleOptions = roles.map((role) => ({ value: role, label: role }))

const withAdd = Effect.fnUntraced(function* () {
  const store = yield* StaffStore
  const form = yield* Form.make(Draft, { name: "", email: "", role: "Engineer" })

  return {
    nameField: form.field("name"),
    emailField: form.field("email"),
    roleField: form.field("role"),
    busy: form.submitting,
    onSubmit: form.submitThen(
      (values) =>
        Effect.gen(function* () {
          const all = yield* store.select.people.get

          if (takenBy(all, values.email, -1))
            return yield* Effect.fail(
              new Form.Rejected({ message: DUPLICATE, fields: { email: DUPLICATE } }),
            )

          yield* store.commands.added({
            name: values.name.trim(),
            email: values.email.trim(),
            role: asRole(values.role),
          })
        }),
      form.reset,
    ),
  }
})

const EditPerson = compose(
  withProps({
    editing: Props.State(Schema.NullOr(Schema.Int)),
    onClose: Props.Action,
  }),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* StaffStore
      const id = yield* props.editing.get
      const people = yield* store.select.people.get
      const person = people.find((now) => now.id === id)
      const form = yield* Form.make(Draft, {
        name: person?.name ?? "",
        email: person?.email ?? "",
        role: person?.role ?? "Engineer",
      })

      return {
        nameField: form.field("name"),
        emailField: form.field("email"),
        roleField: form.field("role"),
        busy: form.submitting,
        onSave: form.submitThen(
          (values) =>
            Effect.gen(function* () {
              const all = yield* store.select.people.get

              if (takenBy(all, values.email, id ?? -1))
                return yield* Effect.fail(
                  new Form.Rejected({ message: DUPLICATE, fields: { email: DUPLICATE } }),
                )

              yield* store.commands.edited({
                id: id ?? -1,
                name: values.name.trim(),
                email: values.email.trim(),
                role: asRole(values.role),
              })
            }),
          props.onClose,
        ),
      }
    }),
  ),
)((props) => (
  <form onSubmit={Events.prevent(props.onSave)}>
    <TextField id="edit-name" label="Name" hint="Full name" type="text" field={props.nameField} />
    <TextField
      id="edit-email"
      label="Email"
      hint="Address used to contact this person"
      type="text"
      field={props.emailField}
    />
    <Select id="edit-role" label="Role" field={props.roleField} options={roleOptions} />
    <p>
      <SubmitButton label="Save" busy={props.busy} />{" "}
      <button type="button" onClick={props.onClose}>
        Cancel
      </button>
    </p>
  </form>
))

const RemovePerson = compose(
  withProps({
    removing: Props.State(Schema.NullOr(Schema.Int)),
    onClose: Props.Action,
  }),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* StaffStore
      const id = yield* props.removing.get
      const people = yield* store.select.people.get
      const name = people.find((now) => now.id === id)?.name ?? ""

      return {
        question: `Remove ${name}?`,
        onRemove: Effect.map(store.commands.removed(id ?? -1), () => props.onClose),
      }
    }),
  ),
)((props) => (
  <div>
    <p>{props.question}</p>
    <p>
      <button type="button" onClick={props.onRemove}>
        Remove
      </button>{" "}
      <button type="button" onClick={props.onClose}>
        Cancel
      </button>
    </p>
  </div>
))

export const StaffPage = compose(
  withUiState("editing", Schema.NullOr(Schema.Int), null),
  withUiState("removing", Schema.NullOr(Schema.Int), null),
  withStore(StaffStore, (store) => ({
    people: store.select.people,
    count: store.select.count,
  })),
  withHandlers((props) => ({
    onEdit: (id: number) => UiState.set(props.editing, id),
    onRemove: (id: number) => UiState.set(props.removing, id),
  })),
  withAdd,
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const closeEdit = UiState.set(props.editing, null)
      const closeRemove = UiState.set(props.removing, null)
      const editOpen = Reactive.map(props.editing, (now) => now !== null)
      const removeOpen = Reactive.map(props.removing, (now) => now !== null)

      return {
        editDialog: yield* pipe(
          editOpen,
          Reactive.when(
            Dialog({ id: "edit", title: "Edit person" }, View.child(EditPerson, {
              editing: props.editing,
              onClose: closeEdit,
            })),
            { onClose: closeEdit },
          ),
        ),
        removeDialog: yield* pipe(
          removeOpen,
          Reactive.when(
            Dialog({ id: "remove", title: "Remove person" }, View.child(RemovePerson, {
              removing: props.removing,
              onClose: closeRemove,
            })),
            { onClose: closeRemove },
          ),
        ),
      }
    }),
  ),
)((props) => (
  <main>
    <h1>Staff</h1>
    <p>
      <output role="status" aria-label="Staff count">
        {props.count}
      </output>
    </p>
    <table aria-label="Staff">
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Email</th>
          <th scope="col">Role</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>
        <For each={props.people} by={(person) => String(person.id)}>
          {(person, key) => (
            <tr>
              <td>{Reactive.map(person, (now) => now.name)}</td>
              <td>{Reactive.map(person, (now) => now.email)}</td>
              <td>{Reactive.map(person, (now) => now.role)}</td>
              <td>
                <button type="button" onClick={props.onEdit(Number(key))}>
                  {Reactive.map(person, (now) => `Edit ${now.name}`)}
                </button>{" "}
                <button type="button" onClick={props.onRemove(Number(key))}>
                  {Reactive.map(person, (now) => `Remove ${now.name}`)}
                </button>
              </td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <form aria-label="Add person" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField id="add-name" label="Name" hint="Full name" type="text" field={props.nameField} />
      <TextField
        id="add-email"
        label="Email"
        hint="Address used to contact this person"
        type="text"
        field={props.emailField}
      />
      <Select id="add-role" label="Role" field={props.roleField} options={roleOptions} />
      <p>
        <SubmitButton label="Add person" busy={props.busy} />
      </p>
    </form>
    {props.editDialog}
    {props.removeDialog}
  </main>
))
