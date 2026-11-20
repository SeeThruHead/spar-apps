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
  withEffect,
  withEffectProps,
  withHandlers,
  withKey,
  withProps,
  withStore,
  withUiState,
} from "spar"
import { Person, StaffStore, draftOf, noPerson, problemsOf } from "./StaffStore.ts"

const EditDialog = compose(
  withProps({
    person: Props.Reactive(Person),
    editing: Props.State(Schema.Boolean),
    onClose: Props.Action,
  }),
  withKey("Escape", (props) => props.onClose),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* StaffStore
      const current = yield* props.person.get
      const name = yield* UiState.make("name", Schema.String, current.name)
      const email = yield* UiState.make("email", Schema.String, current.email)
      const role = yield* UiState.make("role", Schema.String, current.role)
      const problems = yield* UiState.make("problems", Schema.Array(Schema.String), [])
      const nameField = yield* Handle.make
      const onSave = Effect.gen(function* () {
        const people = yield* store.select.people.get
        const typedName = yield* name.get
        const typedEmail = yield* email.get
        const typedRole = yield* role.get
        const draft = draftOf({ name: typedName, email: typedEmail, role: typedRole })
        const found = problemsOf(people, draft, current.id)
        if (found.length > 0) {
          yield* UiState.set(problems, found)
          return
        }
        yield* store.commands.updated({ id: current.id, ...draft })
        yield* UiState.set(props.editing, false)
      })

      return {
        name,
        email,
        role,
        problems,
        nameField,
        onSave,
        hasProblems: Reactive.map(problems, (list) => list.length > 0),
        setName: (text: string) => UiState.set(name, text),
        setEmail: (text: string) => UiState.set(email, text),
        setRole: (text: string) => UiState.set(role, text),
      }
    }),
  ),
  withEffect((props) => Handle.focus(props.nameField)),
)((props) => (
  <div class="dialog" role="dialog" aria-label="Edit person">
    <form onSubmit={Events.prevent(props.onSave)}>
      <input
        type="text"
        aria-label="Name"
        ref={props.nameField}
        value={props.name}
        onInput={(event) => props.setName(event.currentTarget.value)}
      />
      <input
        type="text"
        aria-label="Email"
        value={props.email}
        onInput={(event) => props.setEmail(event.currentTarget.value)}
      />
      <select
        aria-label="Role"
        value={props.role}
        onChange={(event) => props.setRole(event.currentTarget.value)}
      >
        <option value="Engineer">Engineer</option>
        <option value="Manager">Manager</option>
        <option value="Designer">Designer</option>
      </select>
      <Show when={props.hasProblems}>
        <div role="alert">
          <For each={props.problems} by={(problem) => problem}>
            {(problem) => <p>{problem}</p>}
          </For>
        </div>
      </Show>
      <button type="submit">Save</button>
      <button type="button" onClick={props.onClose}>
        Cancel
      </button>
    </form>
  </div>
))

const RemoveDialog = compose(
  withProps({ person: Props.Reactive(Person), onClose: Props.Action }),
  withKey("Escape", (props) => props.onClose),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* StaffStore
      const current = yield* props.person.get

      return {
        question: Reactive.map(props.person, (now) => `Remove ${now.name}?`),
        onRemove: store.commands.removed(current.id),
      }
    }),
  ),
)((props) => (
  <div class="dialog" role="dialog" aria-label="Remove person">
    <p>{props.question}</p>
    <button type="button" onClick={props.onRemove}>
      Remove
    </button>
    <button type="button" onClick={props.onClose}>
      Cancel
    </button>
  </div>
))

const StaffRow = compose(
  withProps({ person: Props.Reactive(Person) }),
  withUiState("editing", Schema.Boolean, false),
  withUiState("removing", Schema.Boolean, false),
  withEffectProps(
    Effect.fnUntraced(function* () {
      return {
        editButton: yield* Handle.make,
      }
    }),
  ),
  withHandlers((props) => ({
    editLabel: Reactive.map(props.person, (now) => `Edit ${now.name}`),
    removeLabel: Reactive.map(props.person, (now) => `Remove ${now.name}`),
    onEdit: UiState.set(props.editing, true),
    onRemove: UiState.set(props.removing, true),
    onCloseEdit: [UiState.set(props.editing, false), Handle.focus(props.editButton)],
    onCloseRemove: UiState.set(props.removing, false),
  })),
)((props) => (
  <tr>
    <td>{Reactive.map(props.person, (now) => now.name)}</td>
    <td>{Reactive.map(props.person, (now) => now.email)}</td>
    <td>{Reactive.map(props.person, (now) => now.role)}</td>
    <td>
      <button
        type="button"
        ref={props.editButton}
        aria-label={props.editLabel}
        onClick={props.onEdit}
      >
        Edit
      </button>{" "}
      <button type="button" aria-label={props.removeLabel} onClick={props.onRemove}>
        Remove
      </button>
      <Show when={props.editing}>
        <EditDialog person={props.person} editing={props.editing} onClose={props.onCloseEdit} />
      </Show>
      <Show when={props.removing}>
        <RemoveDialog person={props.person} onClose={props.onCloseRemove} />
      </Show>
    </td>
  </tr>
))

const withAdd = withEffectProps(
  Effect.fnUntraced(function* () {
    const store = yield* StaffStore
    const name = yield* UiState.make("name", Schema.String, "")
    const email = yield* UiState.make("email", Schema.String, "")
    const role = yield* UiState.make("role", Schema.String, "Engineer")
    const problems = yield* UiState.make("problems", Schema.Array(Schema.String), [])
    const onSubmit = Effect.gen(function* () {
      const people = yield* store.select.people.get
      const typedName = yield* name.get
      const typedEmail = yield* email.get
      const typedRole = yield* role.get
      const draft = draftOf({ name: typedName, email: typedEmail, role: typedRole })
      const found = problemsOf(people, draft, noPerson)
      if (found.length > 0) {
        yield* UiState.set(problems, found)
        return
      }
      yield* store.commands.added(draft)
      yield* UiState.set(name, "")
      yield* UiState.set(email, "")
      yield* UiState.set(role, "Engineer")
      yield* UiState.set(problems, [])
    })

    return {
      name,
      email,
      role,
      onSubmit,
      hasProblems: Reactive.map(problems, (list) => list.length > 0),
      problems,
      setName: (text: string) => UiState.set(name, text),
      setEmail: (text: string) => UiState.set(email, text),
      setRole: (text: string) => UiState.set(role, text),
    }
  }),
)

export const StaffPage = compose(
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
    <form aria-label="Add person" onSubmit={Events.prevent(props.onSubmit)}>
      <input
        type="text"
        aria-label="Name"
        value={props.name}
        onInput={(event) => props.setName(event.currentTarget.value)}
      />
      <input
        type="text"
        aria-label="Email"
        value={props.email}
        onInput={(event) => props.setEmail(event.currentTarget.value)}
      />
      <select
        aria-label="Role"
        value={props.role}
        onChange={(event) => props.setRole(event.currentTarget.value)}
      >
        <option value="Engineer">Engineer</option>
        <option value="Manager">Manager</option>
        <option value="Designer">Designer</option>
      </select>
      <Show when={props.hasProblems}>
        <div role="alert">
          <For each={props.problems} by={(problem) => problem}>
            {(problem) => <p>{problem}</p>}
          </For>
        </div>
      </Show>
      <button type="submit">Add person</button>
    </form>
  </main>
))
