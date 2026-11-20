import { Schema } from "effect"
import { Events, Form, Props, Router, View } from "spar"
import { TextField } from "@spar/ui"

export const NoteRowView = View.make(
  "NoteRowView",
  { title: Props.Reactive(Schema.String), link: Router.Link },
  (props) => (
    <li>
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.title}
      </a>
    </li>
  ),
)

export const ListPageView = View.make(
  "ListPageView",
  {
    rows: Props.Element,
    titleField: Form.Field(Schema.String),
    bodyField: Form.Field(Schema.String),
    onSubmit: Props.Action,
  },
  (props) => (
    <section>
      <h1>Notes</h1>
      <ul aria-label="Notes">{props.rows}</ul>
      <form aria-label="New note" onSubmit={Events.prevent(props.onSubmit)}>
        <TextField
          id="new-title"
          label="Title"
          hint="Shown in the list"
          type="text"
          field={props.titleField}
        />
        <TextField id="new-body" label="Body" hint="Optional" type="text" field={props.bodyField} />
        <button type="submit">Add note</button>
      </form>
    </section>
  ),
)
