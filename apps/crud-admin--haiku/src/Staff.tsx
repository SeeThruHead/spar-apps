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
  withKey,
  withProps,
  withStore,
  withUiState,
} from "spar"
import { Person, StaffStore, problemsOf } from "./StaffStore.ts"

const EditDialog = compose(
  withProps({ person: Props.Reactive(Person), onClose: Props.Action }),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* StaffStore
      const current = yield* props.person.get
      const name = yield* UiState.make("name", Schema.String, current.name)
      const email = yield* UiState.make("email", Schema.String, current.email)
      const role = yield* UiState.make("role", Schema.String, current.role)
      const nameError = yield* UiState.make("nameError", Schema.String, "")
      const emailError = yield* UiState.make("emailError", Schema.String, "")
      const first = yield* Handle.make

      return {
        name,
        email,
        role,
        nameError,
        emailError,
        first,
        onName: (value: string) => UiState.set(name, value),
        onEmail: (value: string) => UiState.set(email, value),
        onRole: (value: string) => UiState.set(role, value),
        onCancel: props.onClose,
        onSave: Effect.gen(function* () {
          const draft = { name: yield* name.get, email: yield* email.get }
          const others = (yield* store.select.people.get).filter((person) => person.id !== current.id)
          const problems = problemsOf(draft, others)
          yield* UiState.set(nameError, problems.name)
          yield* UiState.set(emailError, problems.email)
          if (problems.name !== "" || problems.email !== "") return
          yield* store.commands.edited({
            id: current.id,
            name: draft.name.trim(),
            email: draft.email.trim(),
            role: yield* role.get,
          })
          return props.onClose
        }),
      }
    }),
  ),
  withEffect((props: { readonly first: Handle.Handle }) =>
    Effect.andThen(Effect.yieldNow, Handle.focus(props.first)),
  ),
)((props) => (
  <div role="dialog" aria-modal="true" aria-label="Edit person" class="dialog">
    <form onSubmit={Events.prevent(props.onSave)}>
      <label>
        Name
        <input
          type="text"
          ref={props.first}
          value={props.name}
          onInput={(event) => props.onName(event.currentTarget.value)}
        />
      </label>
      <Show when={Reactive.map(props.nameError, (message) => message !== "")}>
        <p role="alert">{props.nameError}</p>
      </Show>
      <label>
        Email
        <input
          type="text"
          value={props.email}
          onInput={(event) => props.onEmail(event.currentTarget.value)}
        />
      </label>
      <Show when={Reactive.map(props.emailError, (message) => message !== "")}>
        <p role="alert">{props.emailError}</p>
      </Show>
      <label>
        Role
        <select value={props.role} onChange={(event) => props.onRole(event.currentTarget.value)}>
          <option>Engineer</option>
          <option>Manager</option>
          <option>Designer</option>
        </select>
      </label>
      <p>
        <button type="submit">Save</button>{" "}
        <button type="button" onClick={props.onCancel}>
          Cancel
        </button>
      </p>
    </form>
  </div>
))

const RemoveDialog = compose(
  withProps({
    person: Props.Reactive(Person),
    onCancel: Props.Action,
    onConfirm: Props.Action,
  }),
  withEffectProps(
    Effect.fnUntraced(function* () {
      const first = yield* Handle.make

      return { first }
    }),
  ),
  withEffect((props: { readonly first: Handle.Handle }) =>
    Effect.andThen(Effect.yieldNow, Handle.focus(props.first)),
  ),
)((props) => (
  <div role="dialog" aria-modal="true" aria-label="Remove person" class="dialog">
    <p>{Reactive.map(props.person, (now) => `Remove ${now.name}?`)}</p>
    <p>
      <button type="button" onClick={props.onConfirm}>
        Remove
      </button>{" "}
      <button type="button" ref={props.first} onClick={props.onCancel}>
        Cancel
      </button>
    </p>
  </div>
))

const StaffRow = compose(
  withProps({ person: Props.Reactive(Person) }),
  withUiState("dialog", Schema.String, "none"),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const store = yield* StaffStore
      const id = (yield* props.person.get).id
      const edit = yield* Handle.make
      const remove = yield* Handle.make
      const close = Effect.gen(function* () {
        const open = yield* props.dialog.get
        yield* UiState.set(props.dialog, "none")
        yield* Handle.focus(open === "remove" ? remove : edit)
      })

      return {
        edit,
        remove,
        onEdit: UiState.set(props.dialog, "edit"),
        onRemove: UiState.set(props.dialog, "remove"),
        onClose: close,
        onDismiss: Effect.gen(function* () {
          const open = yield* props.dialog.get
          if (open !== "none") yield* close
        }),
        onConfirm: store.commands.removed(id),
      }
    }),
  ),
  withKey("Escape", (props) => props.onDismiss),
)((props) => (
  <tr>
    <td>{Reactive.map(props.person, (now) => now.name)}</td>
    <td>{Reactive.map(props.person, (now) => now.email)}</td>
    <td>{Reactive.map(props.person, (now) => now.role)}</td>
    <td>
      <button
        type="button"
        ref={props.edit}
        aria-label={Reactive.map(props.person, (now) => `Edit ${now.name}`)}
        onClick={props.onEdit}
      >
        Edit
      </button>{" "}
      <button
        type="button"
        ref={props.remove}
        aria-label={Reactive.map(props.person, (now) => `Remove ${now.name}`)}
        onClick={props.onRemove}
      >
        Remove
      </button>
      <Show when={Reactive.map(props.dialog, (open) => open === "edit")}>
        <EditDialog person={props.person} onClose={props.onClose} />
      </Show>
      <Show when={Reactive.map(props.dialog, (open) => open === "remove")}>
        <RemoveDialog person={props.person} onCancel={props.onClose} onConfirm={props.onConfirm} />
      </Show>
    </td>
  </tr>
))

const AddPerson = compose(
  withEffectProps(
    Effect.fnUntraced(function* () {
      const store = yield* StaffStore
      const name = yield* UiState.make("name", Schema.String, "")
      const email = yield* UiState.make("email", Schema.String, "")
      const role = yield* UiState.make("role", Schema.String, "Engineer")
      const nameError = yield* UiState.make("nameError", Schema.String, "")
      const emailError = yield* UiState.make("emailError", Schema.String, "")

      return {
        name,
        email,
        role,
        nameError,
        emailError,
        onName: (value: string) => UiState.set(name, value),
        onEmail: (value: string) => UiState.set(email, value),
        onRole: (value: string) => UiState.set(role, value),
        onSubmit: Effect.gen(function* () {
          const draft = { name: yield* name.get, email: yield* email.get }
          const problems = problemsOf(draft, yield* store.select.people.get)
          yield* UiState.set(nameError, problems.name)
          yield* UiState.set(emailError, problems.email)
          if (problems.name !== "" || problems.email !== "") return
          yield* store.commands.added({
            name: draft.name.trim(),
            email: draft.email.trim(),
            role: yield* role.get,
          })
          yield* UiState.set(name, "")
          yield* UiState.set(email, "")
          yield* UiState.set(role, "Engineer")
        }),
      }
    }),
  ),
)((props) => (
  <form aria-label="Add person" onSubmit={Events.prevent(props.onSubmit)}>
    <label>
      Name
      <input
        type="text"
        value={props.name}
        onInput={(event) => props.onName(event.currentTarget.value)}
      />
    </label>
    <Show when={Reactive.map(props.nameError, (message) => message !== "")}>
      <p role="alert">{props.nameError}</p>
    </Show>
    <label>
      Email
      <input
        type="text"
        value={props.email}
        onInput={(event) => props.onEmail(event.currentTarget.value)}
      />
    </label>
    <Show when={Reactive.map(props.emailError, (message) => message !== "")}>
      <p role="alert">{props.emailError}</p>
    </Show>
    <label>
      Role
      <select value={props.role} onChange={(event) => props.onRole(event.currentTarget.value)}>
        <option>Engineer</option>
        <option>Manager</option>
        <option>Designer</option>
      </select>
    </label>
    <p>
      <button type="submit">Add person</button>
    </p>
  </form>
))

export const Staff = compose(
  withStore(StaffStore, (store) => ({
    count: store.select.count,
    people: store.select.people,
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
          {(person) => <StaffRow person={person} />}
        </For>
      </tbody>
    </table>
    <AddPerson />
  </main>
))
