import { Schema } from "effect"
import { Props, View } from "spar"

export const SessionsPageView = View.make(
  "SessionsPageView",
  { count: Props.Reactive(Schema.String), rows: Props.Element, dialog: Props.Element },
  (props) => (
    <section>
      <h2>Sessions</h2>
      <p>
        <output role="status" aria-label="Session count">
          {props.count}
        </output>
      </p>
      <ul aria-label="Sessions">{props.rows}</ul>
      {props.dialog}
    </section>
  ),
)

export const SessionRowView = View.make(
  "SessionRowView",
  {
    device: Props.Reactive(Schema.String),
    place: Props.Reactive(Schema.String),
    note: Props.Reactive(Schema.String),
    button: Props.Element,
  },
  (props) => (
    <li>
      <span class="device">{props.device}</span> <span class="place">{props.place}</span>{" "}
      <span class="note">{props.note}</span> {props.button}
    </li>
  ),
)

export const RevokeButtonView = View.make(
  "RevokeButtonView",
  { label: Schema.String, onClick: Props.Action },
  (props) => (
    <button type="button" aria-label={props.label} onClick={props.onClick}>
      Revoke
    </button>
  ),
)

export const RevokeContentView = View.make(
  "RevokeContentView",
  {
    text: Props.Reactive(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onRevoke: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <div class="dialog-body">
      <p>{props.text}</p>
      <button type="button" disabled={props.busy} onClick={props.onRevoke}>
        Revoke
      </button>
      <button type="button" disabled={props.busy} onClick={props.onCancel}>
        Cancel
      </button>
    </div>
  ),
)
