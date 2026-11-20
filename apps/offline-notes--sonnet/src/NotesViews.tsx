import { Schema } from "effect"
import { Events, Props, Router, View } from "spar"

export const ShellView = View.make(
  "ShellView",
  { page: Props.Element, status: Props.Element },
  (props) => (
    <div class="shell">
      <main>{props.page}</main>
      {props.status}
    </div>
  ),
)

export const MissingPageView = View.make("MissingPageView", {}, () => <h1>Page not found</h1>)

export const ServerNoteView = View.make(
  "ServerNoteView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li>{text}</li>,
)

export const StatusView = View.make(
  "StatusView",
  {
    waiting: Props.Reactive(Schema.Int),
    toggleLabel: Props.Reactive(Schema.String),
    onToggle: Props.Action,
    count: Props.Reactive(Schema.Int),
    calls: Props.Reactive(Schema.Int),
    items: Props.Element,
  },
  (props) => (
    <aside class="status">
      <p>
        Unsent changes:{" "}
        <span role="status" aria-label="Waiting to send">
          {props.waiting}
        </span>
      </p>
      <button type="button" onClick={props.onToggle}>
        {props.toggleLabel}
      </button>
      <section aria-label="Server copy">
        <h2>Server copy</h2>
        <p>
          Notes held:{" "}
          <span role="status" aria-label="Notes on server">
            {props.count}
          </span>
        </p>
        <p>
          Calls received:{" "}
          <span role="status" aria-label="Server calls">
            {props.calls}
          </span>
        </p>
        <ul aria-label="Server notes">{props.items}</ul>
      </section>
    </aside>
  ),
)

export const AlertView = View.make(
  "AlertView",
  { message: Props.Reactive(Schema.String) },
  ({ message }) => <p role="alert">{message}</p>,
)

export const NoteLinkView = View.make(
  "NoteLinkView",
  { title: Props.Reactive(Schema.String), link: Router.Link },
  ({ title, link }) => (
    <li>
      <a href={link.href} onClick={link.onClick}>
        {title}
      </a>
    </li>
  ),
)

export const ListPageView = View.make(
  "ListPageView",
  {
    items: Props.Element,
    title: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    alert: Props.Element,
    onTitle: Props.Callback(Schema.String),
    onBody: Props.Callback(Schema.String),
    onSubmit: Props.Action,
  },
  (props) => (
    <div class="page">
      <h1>Notes</h1>
      <ul aria-label="Notes">{props.items}</ul>
      <form aria-label="New note" onSubmit={Events.prevent(props.onSubmit)}>
        <label>
          Title
          <input
            type="text"
            value={props.title}
            onInput={(event) => props.onTitle(event.currentTarget.value)}
          />
        </label>
        <label>
          Body
          <textarea
            value={props.body}
            onInput={(event) => props.onBody(event.currentTarget.value)}
          />
        </label>
        {props.alert}
        <button type="submit">Add note</button>
      </form>
    </div>
  ),
)

export const EditNoteView = View.make(
  "EditNoteView",
  {
    heading: Props.Reactive(Schema.String),
    title: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
    alert: Props.Element,
    onTitle: Props.Callback(Schema.String),
    onBody: Props.Callback(Schema.String),
    onSave: Props.Action,
    onDelete: Props.Action,
    back: Router.Link,
  },
  (props) => (
    <div class="page">
      <h1>{props.heading}</h1>
      <form aria-label="Edit note" onSubmit={Events.prevent(props.onSave)}>
        <label>
          Title
          <input
            type="text"
            value={props.title}
            onInput={(event) => props.onTitle(event.currentTarget.value)}
          />
        </label>
        <label>
          Body
          <textarea
            value={props.body}
            onInput={(event) => props.onBody(event.currentTarget.value)}
          />
        </label>
        {props.alert}
        <button type="submit">Save</button>
        <button type="button" onClick={props.onDelete}>
          Delete note
        </button>
      </form>
      <a href={props.back.href} onClick={props.back.onClick}>
        Back to notes
      </a>
    </div>
  ),
)

export const NoteMissingView = View.make("NoteMissingView", { back: Router.Link }, (props) => (
  <div class="page">
    <h1>Note not found</h1>
    <a href={props.back.href} onClick={props.back.onClick}>
      Back to notes
    </a>
  </div>
))

export const NotePageView = View.make(
  "NotePageView",
  { editor: Props.Element, missing: Props.Element },
  (props) => (
    <div>
      {props.editor}
      {props.missing}
    </div>
  ),
)
