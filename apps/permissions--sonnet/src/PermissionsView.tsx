import { Schema } from "effect"
import { Props, View } from "spar"

export const PermissionRowView = View.make(
  "PermissionRowView",
  {
    name: Schema.String,
    viewer: Props.Reactive(Schema.Boolean),
    editor: Props.Reactive(Schema.Boolean),
    busy: Props.Reactive(Schema.Boolean),
    onViewer: Props.Action,
    onEditor: Props.Action,
  },
  (props) => (
    <tr>
      <td>{props.name}</td>
      <td>
        <input
          type="checkbox"
          aria-label={`${props.name} for Viewer`}
          checked={props.viewer}
          disabled={props.busy}
          onChange={props.onViewer}
        />
      </td>
      <td>
        <input
          type="checkbox"
          aria-label={`${props.name} for Editor`}
          checked={props.editor}
          disabled={props.busy}
          onChange={props.onEditor}
        />
      </td>
      <td>
        <input
          type="checkbox"
          aria-label={`${props.name} for Admin`}
          checked={true}
          disabled={true}
        />
      </td>
    </tr>
  ),
)

export const LastSaveItemView = View.make(
  "LastSaveItemView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const LastSaveView = View.make(
  "LastSaveView",
  { items: Props.Element },
  ({ items }) => <ul aria-label="Last save">{items}</ul>,
)

export const PermissionsView = View.make(
  "PermissionsView",
  {
    rows: Props.Element,
    changes: Props.Reactive(Schema.String),
    result: Props.Reactive(Schema.String),
    saveDisabled: Props.Reactive(Schema.Boolean),
    lastSave: Props.Element,
    onSave: Props.Action,
    onDiscard: Props.Action,
  },
  (props) => (
    <main>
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
      <p>
        <output role="status" aria-label="Changes">
          {props.changes}
        </output>
      </p>
      <p>
        <button type="button" disabled={props.saveDisabled} onClick={props.onSave}>
          Save
        </button>{" "}
        <button type="button" disabled={props.saveDisabled} onClick={props.onDiscard}>
          Discard
        </button>
      </p>
      <p>
        <output role="status" aria-label="Save result">
          {props.result}
        </output>
      </p>
      {props.lastSave}
    </main>
  ),
)
