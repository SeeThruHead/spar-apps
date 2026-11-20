import { Schema } from "effect"
import { Props, View } from "spar"

export const PermissionRowView = View.make(
  "PermissionRowView",
  {
    permission: Schema.String,
    viewer: Props.Reactive(Schema.Boolean),
    editor: Props.Reactive(Schema.Boolean),
    busy: Props.Reactive(Schema.Boolean),
    onViewer: Props.Action,
    onEditor: Props.Action,
  },
  (props) => (
    <tr>
      <td>{props.permission}</td>
      <td>
        <input
          type="checkbox"
          aria-label={`${props.permission} for Viewer`}
          checked={props.viewer}
          disabled={props.busy}
          onChange={props.onViewer}
        />
      </td>
      <td>
        <input
          type="checkbox"
          aria-label={`${props.permission} for Editor`}
          checked={props.editor}
          disabled={props.busy}
          onChange={props.onEditor}
        />
      </td>
      <td>
        <input type="checkbox" aria-label={`${props.permission} for Admin`} checked disabled />
      </td>
    </tr>
  ),
)

export const SaveItemView = View.make(
  "SaveItemView",
  {
    text: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.text}</li>,
)

export const LastSaveView = View.make(
  "LastSaveView",
  {
    items: Props.Element,
  },
  (props) => <ul aria-label="Last save">{props.items}</ul>,
)

export const PermissionsView = View.make(
  "PermissionsView",
  {
    changes: Props.Reactive(Schema.String),
    rows: Props.Element,
    actionsOff: Props.Reactive(Schema.Boolean),
    saveResult: Props.Reactive(Schema.String),
    lastSave: Props.Element,
    onSave: Props.Action,
    onDiscard: Props.Action,
  },
  (props) => (
    <section>
      <h1>Permissions</h1>
      <table aria-label="Permissions">
        <thead>
          <tr>
            <th scope="col">Permission</th>
            <th scope="col">Viewer</th>
            <th scope="col">Editor</th>
            <th scope="col">Admin</th>
          </tr>
        </thead>
        <tbody>{props.rows}</tbody>
      </table>
      <p role="status" aria-label="Changes">
        {props.changes}
      </p>
      <p>
        <button type="button" disabled={props.actionsOff} onClick={props.onSave}>
          Save
        </button>{" "}
        <button type="button" disabled={props.actionsOff} onClick={props.onDiscard}>
          Discard
        </button>
      </p>
      <p role="status" aria-label="Save result">
        {props.saveResult}
      </p>
      {props.lastSave}
    </section>
  ),
)
