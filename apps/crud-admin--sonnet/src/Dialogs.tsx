import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Overlay,
  Props,
  UiState,
  View,
  compose,
  withProps,
} from "spar"
import { blank, draftOf, problemsOf } from "./domain.ts"
import { StaffStore } from "./StaffStore.ts"

const EditDialogBody = compose(
  withProps({ editing: Props.State(Schema.NullOr(Schema.Int)) }),
  (props) =>
    Effect.gen(function* () {
      const store = yield* StaffStore
      const people = yield* store.select.people.get
      const id = yield* props.editing.get
      const person = people.find((found) => found.id === id) ?? blank
      const name = yield* UiState.make("name", Schema.String, person.name)
      const email = yield* UiState.make("email", Schema.String, person.email)
      const role = yield* UiState.make("role", Schema.String, person.role)
      const errors = yield* UiState.make("errors", Schema.Array(Schema.String), [])
      const onClose = UiState.set(props.editing, null)

      const onSave = Effect.gen(function* () {
        const draft = yield* draftOf(name, email, role)
        const current = yield* store.select.people.get
        const found = problemsOf(current, draft, person.id)

        if (found.length > 0) {
          yield* UiState.set(errors, found)
          return
        }

        yield* store.commands.updated({ id: person.id, ...draft })
        yield* onClose
      })

      yield* Overlay.modal({ onDismiss: onClose })

      return { name, email, role, errors, onClose, onSave }
    }),
)((props) => (
  <div class="dialog" role="dialog" aria-modal="true" aria-label="Edit person">
    <h2>Edit person</h2>
    <form onSubmit={Events.prevent(props.onSave)}>
      <div>
        <label for="edit-name">Name</label>
        <input
          id="edit-name"
          type="text"
          value={props.name}
          onInput={(event) => UiState.set(props.name, event.currentTarget.value)}
        />
      </div>
      <div>
        <label for="edit-email">Email</label>
        <input
          id="edit-email"
          type="text"
          value={props.email}
          onInput={(event) => UiState.set(props.email, event.currentTarget.value)}
        />
      </div>
      <div>
        <label for="edit-role">Role</label>
        <select
          id="edit-role"
          value={props.role}
          onChange={(event) => UiState.set(props.role, event.currentTarget.value)}
        >
          <option value="Engineer">Engineer</option>
          <option value="Manager">Manager</option>
          <option value="Designer">Designer</option>
        </select>
      </div>
      <For each={props.errors} by={(message) => message}>
        {(message) => <p role="alert">{message}</p>}
      </For>
      <button type="submit">Save</button>
      <button type="button" onClick={props.onClose}>
        Cancel
      </button>
    </form>
  </div>
))

export const EditDialog = View.portal(EditDialogBody)

const RemoveDialogBody = compose(
  withProps({ removing: Props.State(Schema.NullOr(Schema.Int)) }),
  (props) =>
    Effect.gen(function* () {
      const store = yield* StaffStore
      const people = yield* store.select.people.get
      const id = yield* props.removing.get
      const person = people.find((found) => found.id === id) ?? blank
      const onClose = UiState.set(props.removing, null)

      const onConfirm = Effect.gen(function* () {
        yield* store.commands.removed(person.id)
        yield* onClose
      })

      yield* Overlay.modal({ onDismiss: onClose })

      return { message: `Remove ${person.name}?`, onClose, onConfirm }
    }),
)((props) => (
  <div class="dialog" role="dialog" aria-modal="true" aria-label="Remove person">
    <h2>Remove person</h2>
    <p>{props.message}</p>
    <button type="button" onClick={props.onConfirm}>
      Remove
    </button>
    <button type="button" onClick={props.onClose}>
      Cancel
    </button>
  </div>
))

export const RemoveDialog = View.portal(RemoveDialogBody)
