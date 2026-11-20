import { Schema } from "effect"
import { Events, Form, Props, View } from "spar"
import { SubmitButton, TextField } from "@spar/ui"

export const DocumentView = View.make(
  "DocumentView",
  {
    undoDisabled: Props.Reactive(Schema.Boolean),
    redoDisabled: Props.Reactive(Schema.Boolean),
    count: Props.Reactive(Schema.Int),
    onUndo: Props.Action,
    onRedo: Props.Action,
    outline: Props.Element,
    sections: Props.Element,
    addForm: Props.Element,
  },
  (props) => (
    <div>
      <h1>Document</h1>
      <p>
        <button type="button" disabled={props.undoDisabled} onClick={props.onUndo}>
          Undo
        </button>{" "}
        <button type="button" disabled={props.redoDisabled} onClick={props.onRedo}>
          Redo
        </button>
      </p>
      <p role="status" aria-label="Section count">
        {props.count}
      </p>
      <nav aria-label="Outline">
        <ul>{props.outline}</ul>
      </nav>
      <main>
        {props.sections}
        {props.addForm}
      </main>
    </div>
  ),
)

export const OutlineItemView = View.make(
  "OutlineItemView",
  {
    heading: Props.Reactive(Schema.String),
    onChoose: Props.Action,
  },
  (props) => (
    <li>
      <button type="button" onClick={props.onChoose}>
        {props.heading}
      </button>
    </li>
  ),
)

export const SectionView = View.make(
  "SectionView",
  {
    id: Schema.String,
    heading: Props.Reactive(Schema.String),
    display: Props.Element,
    editor: Props.Element,
  },
  (props) => (
    <section id={props.id} role="region" aria-label={props.heading} tabIndex={-1}>
      {props.display}
      {props.editor}
    </section>
  ),
)

export const SectionDisplayView = View.make(
  "SectionDisplayView",
  {
    heading: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    editLabel: Props.Reactive(Schema.String),
    upLabel: Props.Reactive(Schema.String),
    downLabel: Props.Reactive(Schema.String),
    deleteLabel: Props.Reactive(Schema.String),
    editId: Schema.String,
    first: Props.Reactive(Schema.Boolean),
    last: Props.Reactive(Schema.Boolean),
    onEdit: Props.Action,
    onUp: Props.Action,
    onDown: Props.Action,
    onDelete: Props.Action,
  },
  (props) => (
    <div>
      <h2>{props.heading}</h2>
      <p>{props.body}</p>
      <p>
        <button type="button" id={props.editId} onClick={props.onEdit}>
          {props.editLabel}
        </button>{" "}
        <button type="button" disabled={props.first} onClick={props.onUp}>
          {props.upLabel}
        </button>{" "}
        <button type="button" disabled={props.last} onClick={props.onDown}>
          {props.downLabel}
        </button>{" "}
        <button type="button" onClick={props.onDelete}>
          {props.deleteLabel}
        </button>
      </p>
    </div>
  ),
)

export const SectionEditView = View.make(
  "SectionEditView",
  {
    headingId: Schema.String,
    heading: Form.Field(Schema.String),
    body: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSave: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <form aria-label="Edit section" onSubmit={Events.prevent(props.onSave)}>
      <TextField id={props.headingId} label="Heading" hint="" type="text" field={props.heading} />
      <label>
        Body <textarea {...Form.text(props.body)} />
      </label>
      <button type="button" onClick={props.onCancel}>
        Cancel
      </button>{" "}
      <SubmitButton label="Save" busy={props.busy} />
    </form>
  ),
)

export const AddSectionView = View.make(
  "AddSectionView",
  {
    heading: Form.Field(Schema.String),
    body: Form.Field(Schema.String),
    busy: Props.Reactive(Schema.Boolean),
    onSubmit: Props.Action,
  },
  (props) => (
    <form aria-label="Add section" onSubmit={Events.prevent(props.onSubmit)}>
      <TextField id="add-heading" label="Heading" hint="" type="text" field={props.heading} />
      <label>
        Body <textarea {...Form.text(props.body)} />
      </label>
      <SubmitButton label="Add section" busy={props.busy} />
    </form>
  ),
)
