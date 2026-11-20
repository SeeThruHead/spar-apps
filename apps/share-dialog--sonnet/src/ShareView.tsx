import { Schema } from "effect"
import { Props, View } from "spar"

export const RemoveButtonView = View.make(
  "RemoveButtonView",
  {
    label: Schema.String,
    busy: Props.Reactive(Schema.Boolean),
    onRemove: Props.Action,
  },
  (props) => (
    <button type="button" disabled={props.busy} onClick={props.onRemove}>
      {props.label}
    </button>
  ),
)

export const PersonRowView = View.make(
  "PersonRowView",
  {
    email: Schema.String,
    role: Props.Reactive(Schema.String),
    action: Props.Element,
  },
  (props) => (
    <li>
      <span class="email">{props.email}</span> <span class="role">{props.role}</span>{" "}
      {props.action}
    </li>
  ),
)

export const AlertView = View.make(
  "AlertView",
  { text: Props.Reactive(Schema.String) },
  (props) => <p role="alert">{props.text}</p>,
)

export const NoticeView = View.make(
  "NoticeView",
  { text: Props.Reactive(Schema.String) },
  (props) => <p role="status">{props.text}</p>,
)

export const PanelView = View.make(
  "PanelView",
  {
    email: Props.Reactive(Schema.String),
    viewer: Props.Reactive(Schema.Boolean),
    commenter: Props.Reactive(Schema.Boolean),
    editor: Props.Reactive(Schema.Boolean),
    busy: Props.Reactive(Schema.Boolean),
    alert: Props.Element,
    notice: Props.Element,
    people: Props.Element,
    onEmail: Props.Callback(Schema.String),
    onRole: Props.Callback(Schema.String),
    onInvite: Props.Action,
    onClose: Props.Action,
  },
  (props) => (
    <div class="backdrop">
      <section class="panel" role="dialog" aria-modal="true" aria-label="Share Quarterly plan">
        <h2>Share Quarterly plan</h2>
        <p>
          <label for="share-email">Email</label>{" "}
          <input
            id="share-email"
            type="text"
            value={props.email}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
        </p>
        <p>
          <label for="share-role">Role</label>{" "}
          <select id="share-role" onChange={(event) => props.onRole(event.currentTarget.value)}>
            <option value="Viewer" selected={props.viewer}>
              Viewer
            </option>
            <option value="Commenter" selected={props.commenter}>
              Commenter
            </option>
            <option value="Editor" selected={props.editor}>
              Editor
            </option>
          </select>
        </p>
        <p>
          <button type="button" disabled={props.busy} onClick={props.onInvite}>
            Invite
          </button>
        </p>
        {props.alert}
        {props.notice}
        <ul aria-label="People with access">{props.people}</ul>
        <p>
          <button type="button" disabled={props.busy} onClick={props.onClose}>
            Close
          </button>
        </p>
      </section>
    </div>
  ),
)

export const PageView = View.make(
  "PageView",
  {
    pressed: Props.Reactive(Schema.String),
    count: Props.Reactive(Schema.String),
    panel: Props.Element,
    onStar: Props.Action,
    onShare: Props.Action,
  },
  (props) => (
    <main>
      <h1>Quarterly plan</h1>
      <p>Draft numbers for the next quarter.</p>
      <p>
        <button type="button" aria-pressed={props.pressed} onClick={props.onStar}>
          Star
        </button>{" "}
        <button type="button" onClick={props.onShare}>
          Share
        </button>
      </p>
      <p role="status" aria-label="Access count">
        {props.count}
      </p>
      {props.panel}
    </main>
  ),
)
