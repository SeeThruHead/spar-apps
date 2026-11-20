import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const NoteRowView = View.make(
  "NoteRowView",
  { text: Schema.String, onDelete: Props.Action },
  ({ text, onDelete }) => (
    <li>
      <span>{text}</span>
      <button type="button" aria-label={`Delete ${text}`} onClick={onDelete}>
        Delete
      </button>
    </li>
  ),
)

export const EmptyView = View.make("EmptyView", {}, () => <p>No notes yet.</p>)

export const AlertView = View.make(
  "AlertView",
  { message: Props.Reactive(Schema.String) },
  ({ message }) => <p role="alert">{message}</p>,
)

export const NotesView = View.make(
  "NotesView",
  {
    count: Props.Reactive(Schema.Finite),
    notes: Props.Element,
    empty: Props.Element,
    alert: Props.Element,
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
  },
  (props) => (
    <main>
      <h1>Notes</h1>
      <output role="status" aria-label="Note count">
        {props.count}
      </output>
      <ul role="list" aria-label="Notes">
        {props.notes}
      </ul>
      {props.empty}
      <form aria-label="Add note" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField id="note-text" label="Note" hint="Up to 80 characters" type="text" field={props.field} />
        {props.alert}
        <SubmitButton label="Add note" busy={props.busy} />
      </form>
    </main>
  ),
)
