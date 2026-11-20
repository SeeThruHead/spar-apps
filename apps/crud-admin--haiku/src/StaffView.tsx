import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const PersonRowView = View.make(
  "PersonRowView",
  {
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    role: Props.Reactive(Schema.String),
    editLabel: Props.Reactive(Schema.String),
    removeLabel: Props.Reactive(Schema.String),
    onEdit: Props.Action,
    onRemove: Props.Action,
  },
  (props) => (
    <tr>
      <td>{props.name}</td>
      <td>{props.email}</td>
      <td>{props.role}</td>
      <td>
        <button type="button" aria-label={props.editLabel} onClick={props.onEdit}>
          Edit
        </button>{" "}
        <button type="button" aria-label={props.removeLabel} onClick={props.onRemove}>
          Remove
        </button>
      </td>
    </tr>
  ),
)

export const StaffView = View.make(
  "StaffView",
  {
    count: Props.Reactive(Schema.String),
    rows: Props.Element,
    name: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    role: Props.Reactive(Schema.String),
    onRole: Props.Callback(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onAdd: Props.Action,
    editing: Props.Element,
    removing: Props.Element,
  },
  (props) => (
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
        <tbody>{props.rows}</tbody>
      </table>
      <form aria-label="Add person" onSubmit={Events.prevent(props.onAdd)}>
        <TextField id="add-name" label="Name" hint="Required" type="text" field={props.name} />
        <TextField
          id="add-email"
          label="Email"
          hint="Must contain @"
          type="text"
          field={props.email}
        />
        <label for="add-role">Role</label>
        <select
          id="add-role"
          value={props.role}
          onChange={(event) => props.onRole(event.currentTarget.value)}
        >
          <option value="Engineer">Engineer</option>
          <option value="Manager">Manager</option>
          <option value="Designer">Designer</option>
        </select>
        <SubmitButton label="Add person" busy={props.busy} />
      </form>
      {props.editing}
      {props.removing}
    </main>
  ),
)

export const EditPersonView = View.make(
  "EditPersonView",
  {
    name: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    role: Props.Reactive(Schema.String),
    onRole: Props.Callback(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSave: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <form onSubmit={Events.prevent(props.onSave)}>
      <TextField id="edit-name" label="Name" hint="Required" type="text" field={props.name} />
      <TextField
        id="edit-email"
        label="Email"
        hint="Must contain @"
        type="text"
        field={props.email}
      />
      <label for="edit-role">Role</label>
      <select
        id="edit-role"
        value={props.role}
        onChange={(event) => props.onRole(event.currentTarget.value)}
      >
        <option value="Engineer">Engineer</option>
        <option value="Manager">Manager</option>
        <option value="Designer">Designer</option>
      </select>
      <SubmitButton label="Save" busy={props.busy} />
      <button type="button" onClick={props.onCancel}>
        Cancel
      </button>
    </form>
  ),
)

export const RemovePersonView = View.make(
  "RemovePersonView",
  {
    question: Props.Reactive(Schema.String),
    onRemove: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <div>
      <p>{props.question}</p>
      <button type="button" onClick={props.onRemove}>
        Remove
      </button>{" "}
      <button type="button" onClick={props.onCancel}>
        Cancel
      </button>
    </div>
  ),
)
