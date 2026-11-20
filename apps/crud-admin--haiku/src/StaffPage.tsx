import { Effect, Schema } from "effect"
import { Events, For, UiState, compose, withHandlers, withStore, withUiState } from "spar"
import { PersonRow } from "./PersonRow.tsx"
import { StaffStore, problemsOf } from "./StaffStore.ts"

export const StaffPage = compose(
  withStore(StaffStore, (store) => ({
    people: store.select.people,
    count: store.select.count,
    onAdded: store.commands.added,
    onEdited: store.commands.edited,
    onRemoved: store.commands.removed,
  })),
  withUiState("draftName", Schema.String, ""),
  withUiState("draftEmail", Schema.String, ""),
  withUiState("draftRole", Schema.String, "Engineer"),
  withUiState("problems", Schema.Array(Schema.String), []),
  withHandlers((props) => ({
    setDraftName: (value: string) => UiState.set(props.draftName, value),
    setDraftEmail: (value: string) => UiState.set(props.draftEmail, value),
    setDraftRole: (value: string) => UiState.set(props.draftRole, value),
    onAdd: Effect.gen(function* () {
      const name = yield* props.draftName.get
      const email = yield* props.draftEmail.get
      const role = yield* props.draftRole.get
      const everyone = yield* props.people.get
      const found = problemsOf(name, email, everyone)
      yield* UiState.set(props.problems, found)
      if (found.length === 0) {
        yield* props.onAdded({ name: name.trim(), email: email.trim(), role })
        yield* UiState.set(props.draftName, "")
        yield* UiState.set(props.draftEmail, "")
        yield* UiState.set(props.draftRole, "Engineer")
      }
    }),
  })),
)((props) => (
  <main>
    <h1>Staff</h1>
    <p role="status" aria-label="Staff count">
      {props.count}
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
          {(person) => (
            <PersonRow
              person={person}
              everyone={props.people}
            />
          )}
        </For>
      </tbody>
    </table>
    <form aria-label="Add person" onSubmit={Events.prevent(props.onAdd)}>
      <input
        type="text"
        aria-label="Name"
        value={props.draftName}
        onInput={(event) => props.setDraftName(event.currentTarget.value)}
      />
      <input
        type="text"
        aria-label="Email"
        value={props.draftEmail}
        onInput={(event) => props.setDraftEmail(event.currentTarget.value)}
      />
      <select
        aria-label="Role"
        value={props.draftRole}
        onChange={(event) => props.setDraftRole(event.currentTarget.value)}
      >
        <option value="Engineer">Engineer</option>
        <option value="Manager">Manager</option>
        <option value="Designer">Designer</option>
      </select>
      <For each={props.problems} by={(problem) => problem}>
        {(problem) => <p role="alert">{problem}</p>}
      </For>
      <button type="submit">Add person</button>
    </form>
  </main>
))
