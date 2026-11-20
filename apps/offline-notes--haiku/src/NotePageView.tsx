import { Schema } from "effect"
import { Events, Form, Props, Router, View } from "spar"
import { TextField } from "@spar/ui"

export const NotePageView = View.make(
  "NotePageView",
  {
    heading: Props.Reactive(Schema.String),
    editor: Props.Element,
    back: Router.Link,
  },
  (props) => (
    <section>
      <h1>{props.heading}</h1>
      {props.editor}
      <a href={props.back.href} onClick={props.back.onClick}>
        Back to notes
      </a>
    </section>
  ),
)

export const NoteEditorView = View.make(
  "NoteEditorView",
  {
    titleField: Form.Field(Schema.String),
    bodyField: Form.Field(Schema.String),
    onSave: Props.Action,
    onDelete: Props.Action,
  },
  (props) => (
    <form aria-label="Edit note" onSubmit={Events.prevent(props.onSave)}>
      <TextField
        id="edit-title"
        label="Title"
        hint="Shown in the list"
        type="text"
        field={props.titleField}
      />
      <TextField id="edit-body" label="Body" hint="Optional" type="text" field={props.bodyField} />
      <button type="submit">Save</button>
      <button type="button" onClick={props.onDelete}>
        Delete note
      </button>
    </form>
  ),
)
