import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const NameFormView = View.make(
  "NameFormView",
  {
    id: Schema.String,
    submitLabel: Schema.String,
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <form onSubmit={Events.prevent(props.onSubmit)}>
      <TextField id={props.id} label="Name" hint="" type="text" field={props.field} />
      <SubmitButton label={props.submitLabel} busy={props.busy} />
      <button type="button" class="spar-button spar-quiet" onClick={props.onCancel}>
        Cancel
      </button>
    </form>
  ),
)

export const ConfirmView = View.make(
  "ConfirmView",
  {
    text: Props.Reactive(Schema.String),
    onConfirm: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <div class="confirm">
      <p>{props.text}</p>
      <button type="button" class="spar-button" onClick={props.onConfirm}>
        Delete
      </button>
      <button type="button" class="spar-button spar-quiet" onClick={props.onCancel}>
        Cancel
      </button>
    </div>
  ),
)
