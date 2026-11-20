import { Schema } from "effect"
import { Events, Props, View } from "spar"

export const alertFields = { text: Schema.String }

export const AlertView = View.make("AlertView", alertFields, (props) => (
  <p role="alert">{props.text}</p>
))

export const noteFields = { text: Schema.String }

export const NoteView = View.make("NoteView", noteFields, (props) => <p>{props.text}</p>)

export const readFields = {
  name: Props.Reactive(Schema.String),
  pressed: Props.Reactive(Schema.String),
  renameLabel: Props.Reactive(Schema.String),
  onSelect: Props.Action,
  onRename: Props.Action,
}

export const ReadItemView = View.make("ReadItemView", readFields, (props) => (
  <span class="contact-actions">
    <button type="button" aria-pressed={props.pressed} onClick={props.onSelect}>
      {props.name}
    </button>
    <button type="button" onClick={props.onRename}>
      {props.renameLabel}
    </button>
  </span>
))

export const editFields = {
  draft: Props.Reactive(Schema.String),
  alert: Props.Element,
  onDraft: Props.Callback(Schema.String),
  onSave: Props.Action,
  onCancel: Props.Action,
}

export const EditItemView = View.make("EditItemView", editFields, (props) => (
  <span class="rename">
    <label>
      New name{" "}
      <input
        type="text"
        value={props.draft}
        onInput={(event) => props.onDraft(event.currentTarget.value)}
      />
    </label>
    <button type="button" onClick={props.onSave}>
      Save name
    </button>
    <button type="button" onClick={props.onCancel}>
      Cancel rename
    </button>
    {props.alert}
  </span>
))

export const ContactRowView = View.make(
  "ContactRowView",
  {
    display: Props.Element,
    editing: Props.Element,
    email: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      {props.display}
      {props.editing}
      <span class="email">{props.email}</span>
    </li>
  ),
)

export const ContactFormView = View.make(
  "ContactFormView",
  {
    heading: Props.Reactive(Schema.String),
    name: Props.Reactive(Schema.String),
    email: Props.Reactive(Schema.String),
    phone: Props.Reactive(Schema.String),
    nameAlert: Props.Element,
    emailAlert: Props.Element,
    status: Props.Reactive(Schema.String),
    onName: Props.Callback(Schema.String),
    onEmail: Props.Callback(Schema.String),
    onPhone: Props.Callback(Schema.String),
    onSave: Props.Action,
    onDiscard: Props.Action,
  },
  (props) => (
    <div class="contact-form">
      <h2>{props.heading}</h2>
      <form aria-label="Edit contact" onSubmit={Events.prevent(props.onSave)}>
        <label>
          Name{" "}
          <input
            type="text"
            value={props.name}
            onInput={(event) => props.onName(event.currentTarget.value)}
          />
        </label>
        {props.nameAlert}
        <label>
          Email{" "}
          <input
            type="text"
            value={props.email}
            onInput={(event) => props.onEmail(event.currentTarget.value)}
          />
        </label>
        {props.emailAlert}
        <label>
          Phone{" "}
          <input
            type="tel"
            value={props.phone}
            onInput={(event) => props.onPhone(event.currentTarget.value)}
          />
        </label>
        <button type="submit">Save</button>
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

export const DetailView = View.make(
  "DetailView",
  {
    placeholder: Props.Element,
    editor: Props.Element,
  },
  (props) => (
    <section role="region" aria-label="Contact details">
      {props.placeholder}
      {props.editor}
    </section>
  ),
)

export const ContactsView = View.make(
  "ContactsView",
  {
    rows: Props.Element,
    detail: Props.Element,
  },
  (props) => (
    <main>
      <h1>Contacts</h1>
      <div class="layout">
        <ul role="list" aria-label="Contacts">
          {props.rows}
        </ul>
        {props.detail}
      </div>
    </main>
  ),
)
