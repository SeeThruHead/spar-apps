import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const LineView = View.make("LineView", { text: Props.Reactive(Schema.String) }, (props) => (
  <p>{props.text}</p>
))

export const AlertView = View.make("AlertView", { lines: Props.Element }, (props) => (
  <div role="alert" class="problems">
    {props.lines}
  </div>
))

export const PersonFieldsView = View.make(
  "PersonFieldsView",
  {
    prefix: Schema.String,
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    isEngineer: Props.Reactive(Schema.Boolean),
    isManager: Props.Reactive(Schema.Boolean),
    isDesigner: Props.Reactive(Schema.Boolean),
    onName: Props.Callback(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onRole: Props.Callback(Schema.String),
  },
  (props) => (
    <div class="fields">
      <p>
        <label for={`${props.prefix}-name`}>Name</label>{" "}
        <input
          id={`${props.prefix}-name`}
          type="text"
          value={props.name}
          onInput={(event) => props.onName(event.currentTarget.value)}
        />
      </p>
      <p>
        <label for={`${props.prefix}-email`}>Email</label>{" "}
        <input
          id={`${props.prefix}-email`}
          type="text"
          value={props.email}
          onInput={(event) => props.onEmail(event.currentTarget.value)}
        />
      </p>
      <p>
        <label for={`${props.prefix}-role`}>Role</label>{" "}
        <select
          id={`${props.prefix}-role`}
          onChange={(event) => props.onRole(event.currentTarget.value)}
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
      </p>
    </div>
  ),
)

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
        <button type="button" class="spar-button" onClick={props.onEdit}>
          {props.editLabel}
        </button>{" "}
        <button type="button" class="spar-button" onClick={props.onRemove}>
          {props.removeLabel}
        </button>
      </td>
    </tr>
  ),
)

export const AddPersonView = View.make(
  "AddPersonView",
  {
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    isEngineer: Props.Reactive(Schema.Boolean),
    isManager: Props.Reactive(Schema.Boolean),
    isDesigner: Props.Reactive(Schema.Boolean),
    onName: Props.Callback(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onRole: Props.Callback(Schema.String),
    alert: Props.Element,
    onSubmit: Props.Action,
  },
  (props) => (
    <form aria-label="Add person" onSubmit={Events.prevent(props.onSubmit)}>
      <PersonFieldsView
        prefix="add"
        name={props.name}
        email={props.email}
        isEngineer={props.isEngineer}
        isManager={props.isManager}
        isDesigner={props.isDesigner}
        onName={props.onName}
        onEmail={props.onEmail}
        onRole={props.onRole}
      />
      {props.alert}
      <button type="submit" class="spar-button">
        Add person
      </button>
    </form>
  ),
)

export const EditPersonView = View.make(
  "EditPersonView",
  {
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    isEngineer: Props.Reactive(Schema.Boolean),
    isManager: Props.Reactive(Schema.Boolean),
    isDesigner: Props.Reactive(Schema.Boolean),
    onName: Props.Callback(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onRole: Props.Callback(Schema.String),
    alert: Props.Element,
    onSave: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <form onSubmit={Events.prevent(props.onSave)}>
      <PersonFieldsView
        prefix="edit"
        name={props.name}
        email={props.email}
        isEngineer={props.isEngineer}
        isManager={props.isManager}
        isDesigner={props.isDesigner}
        onName={props.onName}
        onEmail={props.onEmail}
        onRole={props.onRole}
      />
      {props.alert}
      <button type="submit" class="spar-button">
        Save
      </button>{" "}
      <button type="button" class="spar-button" onClick={props.onCancel}>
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
      <button type="button" class="spar-button" onClick={props.onRemove}>
        Remove
      </button>{" "}
      <button type="button" class="spar-button" onClick={props.onCancel}>
        Cancel
      </button>
    </div>
  ),
)

export const StaffView = View.make(
  "StaffView",
  {
    count: Props.Reactive(Schema.String),
    rows: Props.Element,
    add: Props.Element,
    editDialog: Props.Element,
    removeDialog: Props.Element,
  },
  (props) => (
    <main>
      <h1>Staff</h1>
      <p>
        Total: <output role="status" aria-label="Staff count">{props.count}</output>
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
      {props.add}
      {props.editDialog}
      {props.removeDialog}
    </main>
  ),
)
