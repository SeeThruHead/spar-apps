import { Schema } from "effect"
import { Events, Props, View } from "spar"

const Pressed = Schema.Literals(["true", "false"])

export const AlertView = View.make(
  "AlertView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <p role="alert">{text}</p>,
)

export const PlaceholderView = View.make(
  "PlaceholderView",
  { text: Schema.String },
  ({ text }) => <p>{text}</p>,
)

export const DisplayView = View.make(
  "DisplayView",
  {
    name: Props.Reactive(Schema.String),
    renameLabel: Props.Reactive(Schema.String),
    pressed: Props.Reactive(Pressed),
    onSelect: Props.Action,
    onRename: Props.Action,
  },
  (props) => (
    <span class="display">
      <button type="button" aria-pressed={props.pressed} onClick={props.onSelect}>
        {props.name}
      </button>{" "}
      <button type="button" onClick={props.onRename}>
        {props.renameLabel}
      </button>
    </span>
  ),
)

export const EditView = View.make(
  "EditView",
  {
    draft: Props.Reactive(Schema.String),
    errors: Props.Element,
    onDraft: Props.Callback(Schema.String),
    onSave: Props.Action,
    onCancel: Props.Action,
  },
  (props) => (
    <span class="edit">
      <input
        type="text"
        aria-label="New name"
        value={props.draft}
        onInput={(event) => props.onDraft(event.currentTarget.value)}
      />{" "}
      <button type="button" onClick={props.onSave}>
        Save name
      </button>{" "}
      <button type="button" onClick={props.onCancel}>
        Cancel rename
      </button>
      {props.errors}
    </span>
  ),
)

export const RowView = View.make(
  "RowView",
  {
    display: Props.Element,
    editing: Props.Element,
    email: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      {props.display}
      {props.editing} <span class="email">{props.email}</span>
    </li>
  ),
)

export const DetailView = View.make(
  "DetailView",
  {
    heading: Props.Reactive(Schema.String),
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    phone: Props.Reactive(Schema.String),
    errors: Props.Element,
    status: Props.Reactive(Schema.String),
    onName: Props.Callback(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onPhone: Props.Callback(Schema.String),
    onSave: Props.Action,
    onDiscard: Props.Action,
  },
  (props) => (
    <div class="detail">
      <h2>{props.heading}</h2>
      <form aria-label="Edit contact" onSubmit={Events.prevent(props.onSave)}>
        <p>
          <input
            type="text"
            aria-label="Name"
            value={props.name}
            onInput={(event) => props.onName(event.currentTarget.value)}
          />
        </p>
        <p>
          <input
            type="email"
            aria-label="Email"
            value={props.email}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
        </p>
        <p>
          <input
            type="tel"
            aria-label="Phone"
            value={props.phone}
            onInput={(event) => props.onPhone(event.currentTarget.value)}
          />
        </p>
        {props.errors}
        <button type="button" onClick={props.onSave}>
          Save
        </button>{" "}
        <button type="button" onClick={props.onDiscard}>
          Discard changes
        </button>
      </form>
      <p role="status" aria-label="Save status">
        {props.status}
      </p>
    </div>
  ),
)

export const ContactsView = View.make(
  "ContactsView",
  {
    rows: Props.Element,
    placeholder: Props.Element,
    detail: Props.Element,
  },
  (props) => (
    <main>
      <h1>Contacts</h1>
      <ul role="list" aria-label="Contacts">
        {props.rows}
      </ul>
      <section role="region" aria-label="Contact details">
        {props.placeholder}
        {props.detail}
      </section>
    </main>
  ),
)
