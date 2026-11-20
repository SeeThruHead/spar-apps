import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const NoteRowView = View.make(
  "NoteRowView",
  { text: Schema.String, onDelete: Props.Action },
  ({ text, onDelete }) => (
    <li>
      <span>{text}</span> <button onClick={onDelete}>{`Delete ${text}`}</button>
    </li>
  ),
)

export const NotesView = View.make(
  "NotesView",
  {
    count: Props.Reactive(Schema.Finite),
    empty: Props.Reactive(Schema.String),
    rows: Props.Element,
    field: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
  },
  (props) => (
    <main>
      <h1>Notes</h1>
      <p role="status" aria-label="Note count">
        {props.count}
      </p>
      <ul role="list" aria-label="Notes">
        {props.rows}
      </ul>
      <p>{props.empty}</p>
      <form aria-label="Add note" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField
          id="note"
          label="Note"
          hint="Up to 80 characters"
          type="text"
          field={props.field}
        />
        <SubmitButton label="Add note" busy={props.busy} />
      </form>
    </main>
  ),
)
