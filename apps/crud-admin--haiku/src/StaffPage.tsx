import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Handle,
  Props,
  Reactive,
  Show,
  UiState,
  compose,
  withKey,
  withProps,
  withStore,
} from "spar"
import { Person, StaffStore, problemOf } from "./StaffStore.ts"

type RowProps = { readonly person: Reactive.Reactive<Person> }

const withRow = Effect.fnUntraced(function* (props: RowProps) {
  const store = yield* StaffStore
  const editing = yield* UiState.make("editing", Schema.Boolean, false)
  const removing = yield* UiState.make("removing", Schema.Boolean, false)
  const editName = yield* UiState.make("editName", Schema.String, "")
  const editEmail = yield* UiState.make("editEmail", Schema.String, "")
  const editRole = yield* UiState.make("editRole", Schema.String, "Engineer")
  const editProblem = yield* UiState.make("editProblem", Schema.String, "")
  const editButton = yield* Handle.make
  const nameField = yield* Handle.make

  const settle = Effect.andThen(Effect.yieldNow, Effect.yieldNow)

  const closeEdit = Effect.gen(function* () {
    yield* UiState.set(editing, false)
    yield* Handle.focus(editButton)
    yield* Effect.void
  })

  const openEdit = Effect.gen(function* () {
    const person = yield* props.person.get
    yield* UiState.set(editName, person.name)
    yield* UiState.set(editEmail, person.email)
    yield* UiState.set(editRole, person.role)
    yield* UiState.set(editProblem, "")
    yield* UiState.set(editing, true)
    yield* settle
    yield* Handle.focus(nameField)
    yield* Effect.void
  })

  const save = Effect.gen(function* () {
    const person = yield* props.person.get
    const people = yield* store.select.people.get
    const nameNow = yield* editName.get
    const emailNow = yield* editEmail.get
    const roleNow = yield* editRole.get
    const details = { name: nameNow.trim(), email: emailNow.trim(), role: roleNow }
    const problem = problemOf(
      details,
      people.filter((other) => other.id !== person.id),
    )

    if (problem !== "") {
      yield* UiState.set(editProblem, problem)
    } else {
      yield* store.commands.edited({ id: person.id, ...details })
      yield* closeEdit
    }
  })

  const remove = Effect.gen(function* () {
    const person = yield* props.person.get
    yield* store.commands.removed(person.id)
  })

  const onEscape = Effect.gen(function* () {
    const editingNow = yield* editing.get
    if (editingNow) {
      yield* closeEdit
    }
    const removingNow = yield* removing.get
    if (removingNow) {
      yield* UiState.set(removing, false)
    }
  })

  return {
    editButton,
    nameField,
    editing,
    removing,
    editName,
    editEmail,
    editRole,
    editProblem,
    onOpenEdit: openEdit,
    onEditName: (value: string) => UiState.set(editName, value),
    onEditEmail: (value: string) => UiState.set(editEmail, value),
    onEditRole: (value: string) => UiState.set(editRole, value),
    onSave: save,
    onCancelEdit: closeEdit,
    onOpenRemove: UiState.set(removing, true),
    onCancelRemove: UiState.set(removing, false),
    onRemove: remove,
    onEscape,
  }
})

export const StaffRow = compose(
  withProps({ person: Props.Reactive(Person) }),
  withRow,
  withKey("Escape", (props) => props.onEscape),
)((props) => (
  <tr>
    <td>{Reactive.map(props.person, (now) => now.name)}</td>
    <td>{Reactive.map(props.person, (now) => now.email)}</td>
    <td>{Reactive.map(props.person, (now) => now.role)}</td>
    <td>
      <button type="button" ref={props.editButton} onClick={props.onOpenEdit}>
        {Reactive.map(props.person, (now) => `Edit ${now.name}`)}
      </button>{" "}
      <button type="button" onClick={props.onOpenRemove}>
        {Reactive.map(props.person, (now) => `Remove ${now.name}`)}
      </button>
      <Show when={props.editing}>
        <div role="dialog" aria-label="Edit person" class="dialog">
          <label>
            Name{" "}
            <input
              type="text"
              ref={props.nameField}
              value={props.editName}
              onInput={(event) => props.onEditName(event.currentTarget.value)}
            />
          </label>
          <label>
            Email{" "}
            <input
              type="text"
              value={props.editEmail}
              onInput={(event) => props.onEditEmail(event.currentTarget.value)}
            />
          </label>
          <label>
            <span>Role</span>{" "}
            <select
              aria-label="Role"
              value={props.editRole}
              onChange={(event) => props.onEditRole(event.currentTarget.value)}
            >
              <option value="Engineer">Engineer</option>
              <option value="Manager">Manager</option>
              <option value="Designer">Designer</option>
            </select>
          </label>
          <Show when={Reactive.map(props.editProblem, (text) => text !== "")}>
            <p role="alert">{props.editProblem}</p>
          </Show>
          <p>
            <button type="button" onClick={props.onSave}>
              Save
            </button>{" "}
            <button type="button" onClick={props.onCancelEdit}>
              Cancel
            </button>
          </p>
        </div>
      </Show>
      <Show when={props.removing}>
        <div role="dialog" aria-label="Remove person" class="dialog">
          <p>{Reactive.map(props.person, (now) => `Remove ${now.name}?`)}</p>
          <p>
            <button type="button" onClick={props.onRemove}>
              Remove
            </button>{" "}
            <button type="button" onClick={props.onCancelRemove}>
              Cancel
            </button>
          </p>
        </div>
      </Show>
    </td>
  </tr>
))

const withAdd = Effect.fnUntraced(function* () {
  const store = yield* StaffStore
  const name = yield* UiState.make("name", Schema.String, "")
  const email = yield* UiState.make("email", Schema.String, "")
  const role = yield* UiState.make("role", Schema.String, "Engineer")
  const problem = yield* UiState.make("problem", Schema.String, "")

  const onAdd = Effect.gen(function* () {
    const nameNow = yield* name.get
    const emailNow = yield* email.get
    const roleNow = yield* role.get
    const details = { name: nameNow.trim(), email: emailNow.trim(), role: roleNow }
    const people = yield* store.select.people.get
    const text = problemOf(details, people)

    if (text !== "") {
      yield* UiState.set(problem, text)
    } else {
      yield* store.commands.added(details)
      yield* UiState.set(name, "")
      yield* UiState.set(email, "")
      yield* UiState.set(role, "Engineer")
      yield* UiState.set(problem, "")
    }
  })

  return {
    name,
    email,
    role,
    problem,
    onName: (value: string) => UiState.set(name, value),
    onEmail: (value: string) => UiState.set(email, value),
    onRole: (value: string) => UiState.set(role, value),
    onAdd,
  }
})

export const Root = compose(
  withStore(StaffStore, (store) => ({
    people: store.select.people,
    count: store.select.count,
  })),
  withAdd,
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
          {(person) => <StaffRow person={person} />}
        </For>
      </tbody>
    </table>
    <form aria-label="Add person" onSubmit={Events.prevent(props.onAdd)}>
      <label>
        Name{" "}
        <input
          type="text"
          value={props.name}
          onInput={(event) => props.onName(event.currentTarget.value)}
        />
      </label>
      <label>
        Email{" "}
        <input
          type="text"
          value={props.email}
          onInput={(event) => props.onEmail(event.currentTarget.value)}
        />
      </label>
      <label>
        <span>Role</span>{" "}
        <select
          aria-label="Role"
          value={props.role}
          onChange={(event) => props.onRole(event.currentTarget.value)}
        >
          <option value="Engineer">Engineer</option>
          <option value="Manager">Manager</option>
          <option value="Designer">Designer</option>
        </select>
      </label>
      <button type="submit">Add person</button>
      <Show when={Reactive.map(props.problem, (text) => text !== "")}>
        <p role="alert">{props.problem}</p>
      </Show>
    </form>
  </main>
))
