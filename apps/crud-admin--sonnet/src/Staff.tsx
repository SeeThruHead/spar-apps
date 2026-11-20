import { Effect, Schema, pipe } from "effect"
import {
  Events,
  For,
  Reactive,
  UiState,
  compose,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { EditDialog, RemoveDialog } from "./Dialogs.tsx"
import { draftOf, problemsOf } from "./domain.ts"
import { StaffStore } from "./StaffStore.ts"

const withDraftFields = compose(
  withUiState("name", Schema.String, ""),
  withUiState("email", Schema.String, ""),
  withUiState("role", Schema.String, "Engineer"),
  withUiState("errors", Schema.Array(Schema.String), []),
)

const withDialogFields = compose(
  withUiState("editing", Schema.NullOr(Schema.Int), null),
  withUiState("removing", Schema.NullOr(Schema.Int), null),
)

export const Root = compose(
  withStore(StaffStore, (store) => ({
    rows: store.select.people,
    count: store.select.count,
  })),
  withDraftFields,
  withDialogFields,
  withHandlers((props) => ({
    onEdit: (id: number) => UiState.set(props.editing, id),
    onRemove: (id: number) => UiState.set(props.removing, id),
  })),
  (props) =>
    Effect.gen(function* () {
      const store = yield* StaffStore

      const onSubmit = Effect.gen(function* () {
        const draft = yield* draftOf(props.name, props.email, props.role)
        const current = yield* store.select.people.get
        const found = problemsOf(current, draft, null)

        if (found.length > 0) {
          yield* UiState.set(props.errors, found)
          return
        }

        yield* store.commands.added(draft)
        yield* UiState.set(props.errors, [])
        yield* UiState.set(props.name, "")
        yield* UiState.set(props.email, "")
        yield* UiState.set(props.role, "Engineer")
      })

      const editDialog = yield* pipe(
        Reactive.map(props.editing, (id) => id !== null),
        Reactive.when(EditDialog, { editing: props.editing }),
      )

      const removeDialog = yield* pipe(
        Reactive.map(props.removing, (id) => id !== null),
        Reactive.when(RemoveDialog, { removing: props.removing }),
      )

      return { onSubmit, editDialog, removeDialog }
    }),
)((props) => (
  <main class="staff">
    <h1>Staff</h1>
    <p>
      People: <output role="status" aria-label="Staff count">{props.count}</output>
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
        <For each={props.rows} by={(person) => String(person.id)}>
          {(person, id) => (
            <tr>
              <td>{Reactive.map(person, (now) => now.name)}</td>
              <td>{Reactive.map(person, (now) => now.email)}</td>
              <td>{Reactive.map(person, (now) => now.role)}</td>
              <td>
                <button
                  type="button"
                  aria-label={Reactive.map(person, (now) => `Edit ${now.name}`)}
                  onClick={props.onEdit(Number(id))}
                >
                  Edit
                </button>
                <button
                  type="button"
                  aria-label={Reactive.map(person, (now) => `Remove ${now.name}`)}
                  onClick={props.onRemove(Number(id))}
                >
                  Remove
                </button>
              </td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
    <form aria-label="Add person" onSubmit={Events.prevent(props.onSubmit)}>
      <div>
        <label for="add-name">Name</label>
        <input
          id="add-name"
          type="text"
          value={props.name}
          onInput={(event) => UiState.set(props.name, event.currentTarget.value)}
        />
      </div>
      <div>
        <label for="add-email">Email</label>
        <input
          id="add-email"
          type="text"
          value={props.email}
          onInput={(event) => UiState.set(props.email, event.currentTarget.value)}
        />
      </div>
      <div>
        <label for="add-role">Role</label>
        <select
          id="add-role"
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
      <button type="submit">Add person</button>
    </form>
    {props.editDialog}
    {props.removeDialog}
  </main>
))
