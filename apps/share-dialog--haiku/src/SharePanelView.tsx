import { Schema } from "effect"
import { Props, View } from "spar"

export const RemoveButtonView = View.make(
  "RemoveButtonView",
  {
    email: Schema.String,
    removing: Props.Reactive(Schema.Boolean),
    onRemove: Props.Action,
  },
  (props) => (
    <button type="button" disabled={props.removing} onClick={props.onRemove}>
      Remove {props.email}
    </button>
  ),
)

export const PersonRowView = View.make(
  "PersonRowView",
  {
    email: Schema.String,
    role: Props.Reactive(Schema.String),
    remove: Props.Element,
  },
  (props) => (
    <li>
      <span>{props.email}</span> <span>{props.role}</span> {props.remove}
    </li>
  ),
)

export const NoticeView = View.make(
  "NoticeView",
  {
    role: Schema.String,
    text: Props.Reactive(Schema.String),
  },
  (props) => <p role={props.role}>{props.text}</p>,
)

export const SharePanelView = View.make(
  "SharePanelView",
  {
    email: Props.Reactive(Schema.String),
    role: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onEmail: Props.Callback(Schema.String),
    onRole: Props.Callback(Schema.String),
    onInvite: Props.Action,
    onClose: Props.Action,
    alert: Props.Element,
    status: Props.Element,
    rows: Props.Element,
  },
  (props) => (
    <section class="share-panel" role="dialog" aria-label="Share Quarterly plan">
      <h2>Share Quarterly plan</h2>
      <p>
        <label>
          Email{" "}
          <input
            type="text"
            value={props.email}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
        </label>
      </p>
      <p>
        <label>
          Role{" "}
          <select
            value={props.role}
            onChange={(event) => props.onRole(event.currentTarget.value)}
          >
            <option value="Viewer">Viewer</option>
            <option value="Commenter">Commenter</option>
            <option value="Editor">Editor</option>
          </select>
        </label>
      </p>
      <p>
        <button type="button" disabled={props.busy} onClick={props.onInvite}>
          Invite
        </button>
      </p>
      {props.alert}
      {props.status}
      <ul aria-label="People with access">{props.rows}</ul>
      <p>
        <button type="button" disabled={props.busy} onClick={props.onClose}>
          Close
        </button>
      </p>
    </section>
  ),
)
