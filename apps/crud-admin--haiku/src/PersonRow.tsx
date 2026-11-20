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
  withHandlers,
  withProps,
  withStore,
  withUiState,
} from "spar"
import { Person, StaffStore, problemsOf } from "./StaffStore.ts"

const withHandles = () =>
  Effect.gen(function* () {
    const editButton = yield* Handle.make
    const nameField = yield* Handle.make
    return { editButton, nameField }
  })

const withFlags = compose(
  withUiState("editing", Schema.Boolean, false),
  withUiState("removing", Schema.Boolean, false),
)

const withDrafts = compose(
  withUiState("draftName", Schema.String, ""),
  withUiState("draftEmail", Schema.String, ""),
  withUiState("draftRole", Schema.String, "Engineer"),
  withUiState("problems", Schema.Array(Schema.String), []),
)

export const PersonRow = compose(
  withProps({
    person: Props.Reactive(Person),
    everyone: Props.Reactive(Schema.Array(Person)),
  }),
  withStore(StaffStore, (store) => ({
    onEdited: store.commands.edited,
    onRemoved: store.commands.removed,
  })),
  withHandles,
  withFlags,
  withDrafts,
  withHandlers((props) => ({
    setName: (value: string) => UiState.set(props.draftName, value),
    setEmail: (value: string) => UiState.set(props.draftEmail, value),
    setRole: (value: string) => UiState.set(props.draftRole, value),
    onEdit: Effect.gen(function* () {
      const now = yield* props.person.get
      yield* UiState.set(props.draftName, now.name)
      yield* UiState.set(props.draftEmail, now.email)
      yield* UiState.set(props.draftRole, now.role)
      yield* UiState.set(props.problems, [])
      yield* UiState.set(props.editing, true)
      yield* Handle.focus(props.nameField)
    }),
    onCancelEdit: Effect.gen(function* () {
      yield* UiState.set(props.editing, false)
      yield* UiState.set(props.problems, [])
      yield* Handle.focus(props.editButton)
    }),
    onSaveEdit: Effect.gen(function* () {
      const now = yield* props.person.get
      const everyone = yield* props.everyone.get
      const name = yield* props.draftName.get
      const email = yield* props.draftEmail.get
      const role = yield* props.draftRole.get
      const found = problemsOf(
        name,
        email,
        everyone.filter((other) => other.id !== now.id),
      )
      yield* UiState.set(props.problems, found)
      if (found.length === 0) {
        yield* props.onEdited({ id: now.id, name: name.trim(), email: email.trim(), role })
        yield* UiState.set(props.editing, false)
        yield* UiState.set(props.problems, [])
        yield* Handle.focus(props.editButton)
      }
    }),
    onAskRemove: UiState.set(props.removing, true),
    onCancelRemove: UiState.set(props.removing, false),
    onConfirmRemove: Effect.gen(function* () {
      const now = yield* props.person.get
      yield* UiState.set(props.removing, false)
      yield* props.onRemoved(now.id)
    }),
    onKeyRemove: (key: string) => (key === "Escape" ? UiState.set(props.removing, false) : Effect.void),
  })),
  withHandlers((props) => ({
    onKeyEdit: (key: string) => (key === "Escape" ? props.onCancelEdit : Effect.void),
  })),
)((props) => (
  <tr>
    <td>{Reactive.map(props.person, (now) => now.name)}</td>
    <td>{Reactive.map(props.person, (now) => now.email)}</td>
    <td>{Reactive.map(props.person, (now) => now.role)}</td>
    <td>
      <button type="button" ref={props.editButton} onClick={props.onEdit}>
        {Reactive.map(props.person, (now) => `Edit ${now.name}`)}
      </button>{" "}
      <button type="button" onClick={props.onAskRemove}>
        {Reactive.map(props.person, (now) => `Remove ${now.name}`)}
      </button>
      <Show when={props.editing}>
        <div
          class="dialog"
          role="dialog"
          aria-label="Edit person"
          onKeydown={(event) => props.onKeyEdit(event.key)}
        >
          <form onSubmit={Events.prevent(props.onSaveEdit)}>
            <input
              type="text"
              aria-label="Name"
              ref={props.nameField}
              value={props.draftName}
              onInput={(event) => props.setName(event.currentTarget.value)}
            />
            <input
              type="text"
              aria-label="Email"
              value={props.draftEmail}
              onInput={(event) => props.setEmail(event.currentTarget.value)}
            />
            <select
              aria-label="Role"
              value={props.draftRole}
              onChange={(event) => props.setRole(event.currentTarget.value)}
            >
              <option value="Engineer">Engineer</option>
              <option value="Manager">Manager</option>
              <option value="Designer">Designer</option>
            </select>
            <For each={props.problems} by={(problem) => problem}>
              {(problem) => <p role="alert">{problem}</p>}
            </For>
            <button type="submit">Save</button>{" "}
            <button type="button" onClick={props.onCancelEdit}>
              Cancel
            </button>
          </form>
        </div>
      </Show>
      <Show when={props.removing}>
        <div
          class="dialog"
          role="dialog"
          aria-label="Remove person"
          onKeydown={(event) => props.onKeyRemove(event.key)}
        >
          <p>{Reactive.map(props.person, (now) => `Remove ${now.name}?`)}</p>
          <button type="button" onClick={props.onConfirmRemove}>
            Remove
          </button>{" "}
          <button type="button" onClick={props.onCancelRemove}>
            Cancel
          </button>
        </div>
      </Show>
    </td>
  </tr>
))
