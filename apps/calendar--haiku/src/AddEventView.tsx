import { Schema } from "effect"
import { Props, View } from "spar"

export const FieldAlertView = View.make("FieldAlert", { message: Schema.String }, (props) => (
  <p role="alert">{props.message}</p>
))

export const AddEventView = View.make(
  "AddEvent",
  {
    caption: Props.Reactive(Schema.String),
    title: Props.Reactive(Schema.String),
    time: Props.Reactive(Schema.String),
    onTitle: Props.Callback(Schema.String),
    onTime: Props.Callback(Schema.String),
    titleAlert: Props.Element,
    timeAlert: Props.Element,
    saving: Props.Reactive(Schema.Boolean),
    onSave: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <div class="add-event">
      <p>{props.caption}</p>
      <label>
        Title{" "}
        <input
          type="text"
          value={props.title}
          onInput={(event) => props.onTitle(event.currentTarget.value)}
        />
      </label>
      {props.titleAlert}
      <label>
        Time{" "}
        <input
          type="text"
          value={props.time}
          onInput={(event) => props.onTime(event.currentTarget.value)}
        />
      </label>
      {props.timeAlert}
      <p>
        <button type="button" onClick={props.onCancel}>
          Cancel
        </button>{" "}
        <button type="button" disabled={props.saving} onClick={props.onSave}>
          Save
        </button>
      </p>
    </div>
  ),
)
