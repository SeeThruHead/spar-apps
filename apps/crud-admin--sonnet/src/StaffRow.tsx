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
  withKey,
  withProps,
  withStore,
  withUiState,
} from "spar"
import { focusLater, withHandles } from "./focus.ts"
import { Person, StaffStore, draftOf, problemsOf } from "./Staff.ts"

const withDrafts = compose(
  withUiState("editing", Schema.Boolean, false),
  withUiState("removing", Schema.Boolean, false),
  withUiState("draftName", Schema.String, ""),
  withUiState("draftEmail", Schema.String, ""),
  withUiState("draftRole", Schema.String, "Engineer"),
  withUiState("editProblems", Schema.Array(Schema.String), []),
)

export const StaffRow = compose(
  withProps({ person: Props.Reactive(Person) }),
  withDrafts,
  withHandles,
  withStore(StaffStore, (store) => ({
    people: store.select.people,
    onUpdate: store.commands.updated,
    onRemove: store.commands.removed,
  })),
  withHandlers((props) => {
    const closeEdit = Effect.gen(function* () {
      yield* UiState.set(props.editing, false)
      yield* Handle.focus(props.editButton)
    })
    const closeRemove = Effect.gen(function* () {
      yield* UiState.set(props.removing, false)
      yield* Handle.focus(props.removeButton)
    })
    return {
      name: Reactive.map(props.person, (person) => person.name),
      email: Reactive.map(props.person, (person) => person.email),
      role: Reactive.map(props.person, (person) => person.role),
      editLabel: Reactive.map(props.person, (person) => `Edit ${person.name}`),
      removeLabel: Reactive.map(props.person, (person) => `Remove ${person.name}`),
      question: Reactive.map(props.person, (person) => `Remove ${person.name}?`),
      hasProblems: Reactive.map(props.editProblems, (found) => found.length > 0),
      isEngineer: Reactive.map(props.draftRole, (role) => role === "Engineer"),
      isManager: Reactive.map(props.draftRole, (role) => role === "Manager"),
      isDesigner: Reactive.map(props.draftRole, (role) => role === "Designer"),
      closeEdit,
      closeRemove,
      openEdit: Effect.gen(function* () {
        const person = yield* props.person.get
        yield* UiState.set(props.draftName, person.name)
        yield* UiState.set(props.draftEmail, person.email)
        yield* UiState.set(props.draftRole, person.role)
        yield* UiState.set(props.editProblems, [])
        yield* UiState.set(props.editing, true)
        yield* focusLater(props.editName)
      }),
      openRemove: Effect.gen(function* () {
        yield* UiState.set(props.removing, true)
        yield* focusLater(props.removeCancel)
      }),
      onSave: Effect.gen(function* () {
        const person = yield* props.person.get
        const draft = draftOf(
          yield* props.draftName.get,
          yield* props.draftEmail.get,
          yield* props.draftRole.get,
        )
        const found = problemsOf(yield* props.people.get, draft, person.id)
        const accept = Effect.gen(function* () {
          yield* props.onUpdate({ id: person.id, ...draft })
          yield* closeEdit
        })
        yield* UiState.set(props.editProblems, found)
        yield* found.length === 0 ? accept : Effect.void
      }),
      onConfirm: Effect.gen(function* () {
        const person = yield* props.person.get
        yield* props.onRemove(person.id)
        yield* UiState.set(props.removing, false)
      }),
      onEscape: Effect.gen(function* () {
        const editing = yield* props.editing.get
        const removing = yield* props.removing.get
        yield* editing ? closeEdit : Effect.void
        yield* removing ? closeRemove : Effect.void
      }),
    }
  }),
  withKey("Escape", (props) => props.onEscape),
)((props) => (
  <tr>
    <td>{props.name}</td>
    <td>{props.email}</td>
    <td>{props.role}</td>
    <td>
      <button type="button" ref={props.editButton} onClick={props.openEdit}>
        {props.editLabel}
      </button>
      <button type="button" ref={props.removeButton} onClick={props.openRemove}>
        {props.removeLabel}
      </button>
      <Show when={props.editing}>
        <div role="dialog" aria-modal="true" aria-label="Edit person" class="dialog">
          <form onSubmit={Events.prevent(props.onSave)}>
            <label>
              Name
              <input
                type="text"
                ref={props.editName}
                value={props.draftName}
                onInput={(event) => UiState.set(props.draftName, event.currentTarget.value)}
              />
            </label>
            <label>
              Email
              <input
                type="text"
                value={props.draftEmail}
                onInput={(event) => UiState.set(props.draftEmail, event.currentTarget.value)}
              />
            </label>
            <label>
              Role
              <select
                value={props.draftRole}
                onChange={(event) => UiState.set(props.draftRole, event.currentTarget.value)}
              >
                <option value="Engineer" selected={props.isEngineer}>
                  Engineer
                </option>
                <option value="Manager" selected={props.isManager}>
                  Manager
                </option>
                <option value="Designer" selected={props.isDesigner}>
                  Designer
                </option>
              </select>
            </label>
            <Show when={props.hasProblems}>
              <div role="alert">
                <For each={props.editProblems} by={(problem) => problem}>
                  {(problem) => <p>{problem}</p>}
                </For>
              </div>
            </Show>
            <button type="submit">Save</button>
            <button type="button" onClick={props.closeEdit}>
              Cancel
            </button>
          </form>
        </div>
      </Show>
      <Show when={props.removing}>
        <div role="dialog" aria-modal="true" aria-label="Remove person" class="dialog">
          <p>{props.question}</p>
          <button type="button" onClick={props.onConfirm}>
            Remove
          </button>
          <button type="button" ref={props.removeCancel} onClick={props.closeRemove}>
            Cancel
          </button>
        </div>
      </Show>
    </td>
  </tr>
))
