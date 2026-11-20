import { Effect, Schema } from "effect"
import {
  Events,
  For,
  Reactive,
  Show,
  UiState,
  compose,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { StaffRow } from "./StaffRow.tsx"
import { StaffStore, draftOf, problemsOf } from "./Staff.ts"

export const StaffPage = compose(
  withStore(StaffStore, (store) => ({
    people: store.select.people,
    count: store.select.count,
    onAdd: store.commands.added,
  })),
  withUiState("name", Schema.String, ""),
  withUiState("email", Schema.String, ""),
  withUiState("role", Schema.String, "Engineer"),
  withUiState("problems", Schema.Array(Schema.String), []),
  withHandlers((props) => ({
    hasProblems: Reactive.map(props.problems, (found) => found.length > 0),
    isEngineer: Reactive.map(props.role, (role) => role === "Engineer"),
    isManager: Reactive.map(props.role, (role) => role === "Manager"),
    isDesigner: Reactive.map(props.role, (role) => role === "Designer"),
    onSubmit: Effect.gen(function* () {
      const draft = draftOf(
        yield* props.name.get,
        yield* props.email.get,
        yield* props.role.get,
      )
      const found = problemsOf(yield* props.people.get, draft, 0)
      const accept = Effect.gen(function* () {
        yield* props.onAdd(draft)
        yield* UiState.set(props.name, "")
        yield* UiState.set(props.email, "")
        yield* UiState.set(props.role, "Engineer")
      })
      yield* UiState.set(props.problems, found)
      yield* found.length === 0 ? accept : Effect.void
    }),
  })),
)((props) => (
  <main>
    <h1>Staff</h1>
    <p>
      Total: <span role="status" aria-label="Staff count">{props.count}</span>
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
      <label>
        Name
        <input
          type="text"
          value={props.name}
          onInput={(event) => UiState.set(props.name, event.currentTarget.value)}
        />
      </label>
      <label>
        Email
        <input
          type="text"
          value={props.email}
          onInput={(event) => UiState.set(props.email, event.currentTarget.value)}
        />
      </label>
      <label>
        Role
        <select
          value={props.role}
          onChange={(event) => UiState.set(props.role, event.currentTarget.value)}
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
          <For each={props.problems} by={(problem) => problem}>
            {(problem) => <p>{problem}</p>}
          </For>
        </div>
      </Show>
      <button type="submit">Add person</button>
    </form>
  </main>
))
