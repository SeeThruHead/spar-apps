import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const AlertView = View.make(
  "AlertView",
  { message: Props.Reactive(Schema.String) },
  ({ message }) => <p role="alert">{message}</p>,
)

export const OutlineItemView = View.make(
  "OutlineItemView",
  { heading: Props.Reactive(Schema.String), onJump: Props.Action },
  (props) => (
    <li>
      <button type="button" onClick={props.onJump}>
        {props.heading}
      </button>
    </li>
  ),
)

export const SectionBodyView = View.make(
  "SectionBodyView",
  {
    heading: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    first: Props.Reactive(Schema.Boolean),
    last: Props.Reactive(Schema.Boolean),
    editLabel: Props.Reactive(Schema.String),
    upLabel: Props.Reactive(Schema.String),
    downLabel: Props.Reactive(Schema.String),
    deleteLabel: Props.Reactive(Schema.String),
    editRef: Props.Handle,
    onEdit: Props.Action,
    onUp: Props.Action,
    onDown: Props.Action,
    onDelete: Props.Action,
  },
  (props) => (
    <div class="section-body">
      <h2>{props.heading}</h2>
      <p>{props.body}</p>
      <button type="button" ref={props.editRef} onClick={props.onEdit}>
        {props.editLabel}
      </button>
      <button type="button" disabled={props.first} onClick={props.onUp}>
        {props.upLabel}
      </button>
      <button type="button" disabled={props.last} onClick={props.onDown}>
        {props.downLabel}
      </button>
      <button type="button" onClick={props.onDelete}>
        {props.deleteLabel}
      </button>
    </div>
  ),
)

export const EditFormView = View.make(
  "EditFormView",
  {
    suffix: Schema.String,
    heading: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    error: Props.Element,
    headingRef: Props.Handle,
    onHeading: Props.Callback(Schema.String),
    onBody: Props.Callback(Schema.String),
    onSave: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <form aria-label="Edit section" onSubmit={Events.prevent(props.onSave)}>
      <label for={`edit-heading-${props.suffix}`}>Heading</label>
      <input
        id={`edit-heading-${props.suffix}`}
        type="text"
        ref={props.headingRef}
        value={props.heading}
        onInput={(event) => props.onHeading(event.currentTarget.value)}
      />
      <label for={`edit-body-${props.suffix}`}>Body</label>
      <textarea
        id={`edit-body-${props.suffix}`}
        value={props.body}
        onInput={(event) => props.onBody(event.currentTarget.value)}
      />
      {props.error}
      <button type="submit">Save</button>
      <button type="button" onClick={props.onCancel}>
        Cancel
      </button>
    </form>
  ),
)

export const SectionRowView = View.make(
  "SectionRowView",
  {
    heading: Props.Reactive(Schema.String),
    region: Props.Handle,
    content: Props.Element,
    editor: Props.Element,
  },
  (props) => (
    <section role="region" aria-label={props.heading} tabIndex={-1} ref={props.region}>
      {props.content}
      {props.editor}
    </section>
  ),
)

export const AddFormView = View.make(
  "AddFormView",
  {
    heading: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    error: Props.Element,
    onHeading: Props.Callback(Schema.String),
    onBody: Props.Callback(Schema.String),
    onSubmit: Props.Action,
  },
  (props) => (
    <form aria-label="Add section" onSubmit={Events.prevent(props.onSubmit)}>
      <label for="add-heading">Heading</label>
      <input
        id="add-heading"
        type="text"
        value={props.heading}
        onInput={(event) => props.onHeading(event.currentTarget.value)}
      />
      <label for="add-body">Body</label>
      <textarea
        id="add-body"
        value={props.body}
        onInput={(event) => props.onBody(event.currentTarget.value)}
      />
      {props.error}
      <button type="submit">Add section</button>
    </form>
  ),
)

export const DocumentView = View.make(
  "DocumentView",
  {
    count: Props.Reactive(Schema.String),
    undoDisabled: Props.Reactive(Schema.Boolean),
    redoDisabled: Props.Reactive(Schema.Boolean),
    onUndo: Props.Action,
    onRedo: Props.Action,
    outline: Props.Element,
    sections: Props.Element,
    addForm: Props.Element,
  },
  (props) => (
    <div class="document">
      <header>
        <h1>Document</h1>
        <button type="button" disabled={props.undoDisabled} onClick={props.onUndo}>
          Undo
        </button>
        <button type="button" disabled={props.redoDisabled} onClick={props.onRedo}>
          Redo
        </button>
        <span role="status" aria-label="Section count">
          {props.count}
        </span>
      </header>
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
