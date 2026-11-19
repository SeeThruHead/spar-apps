import { Schema } from "effect"
import { TextField } from "@spar/ui"
import { Events, Form, Props, View } from "spar"

export const ProblemLineView = View.make(
  "ProblemLineView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const StaffView = View.make(
  "StaffView",
  {
    count: Props.Reactive(Schema.String),
    rows: Props.Element,
    name: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    role: Form.Field(Schema.String),
    problems: Props.Element,
    onSubmit: Props.Action,
  },
  (props) => (
    <main>
      <h1>Staff</h1>
      <p role="status" aria-label="Staff count">
        {props.count}
      </p>
      <table aria-label="Staff">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
      <form aria-label="Add person" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField id="add-name" label="Name" hint="Required" type="text" field={props.name} />
        <TextField
          id="add-email"
          label="Email"
          hint="Must contain @"
          type="text"
          field={props.email}
        />
        <select id="add-role" aria-label="Role" {...Form.text(props.role)}>
          <option value="Engineer">Engineer</option>
          <option value="Manager">Manager</option>
          <option value="Designer">Designer</option>
        </select>
        <div role="alert">
          <ul>{props.problems}</ul>
        </div>
        <button type="submit">Add person</button>
      </form>
    </main>
  ),
)

export const PersonRowView = View.make(
  "PersonRowView",
  {
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    role: Props.Reactive(Schema.String),
    onEdit: Props.Action,
    onAskRemove: Props.Action,
    editDialog: Props.Element,
    removeDialog: Props.Element,
  },
  (props) => (
    <tr>
      <td>{props.name}</td>
      <td>{props.email}</td>
      <td>{props.role}</td>
      <td>
        <button type="button" onClick={props.onEdit}>
          Edit {props.name}
        </button>
        <button type="button" onClick={props.onAskRemove}>
          Remove {props.name}
        </button>
        {props.editDialog}
        {props.removeDialog}
      </td>
    </tr>
  ),
)

export const EditPersonView = View.make(
  "EditPersonView",
  {
    idPrefix: Schema.String,
    name: Form.Field(Schema.String),
    email: Form.Field(Schema.String),
    role: Form.Field(Schema.String),
    problems: Props.Element,
    onSave: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <form onSubmit={Events.prevent(props.onSave)}>
      <TextField
        id={`${props.idPrefix}-name`}
        label="Name"
        hint="Required"
        type="text"
        field={props.name}
      />
      <TextField
        id={`${props.idPrefix}-email`}
        label="Email"
        hint="Must contain @"
        type="text"
        field={props.email}
      />
      <select id={`${props.idPrefix}-role`} aria-label="Role" {...Form.text(props.role)}>
        <option value="Engineer">Engineer</option>
        <option value="Manager">Manager</option>
        <option value="Designer">Designer</option>
      </select>
      <div role="alert">
        <ul>{props.problems}</ul>
      </div>
      <button type="submit">Save</button>
      <button type="button" onClick={props.onCancel}>
        Cancel
      </button>
    </form>
  ),
)

export const RemovePersonView = View.make(
  "RemovePersonView",
  {
    name: Props.Reactive(Schema.String),
    onRemove: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <section>
      <p>Remove {props.name}?</p>
      <button type="button" onClick={props.onRemove}>
        Remove
      </button>
      <button type="button" onClick={props.onCancel}>
        Cancel
      </button>
    </section>
  ),
)
