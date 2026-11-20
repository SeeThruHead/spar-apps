import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const ListPageView = View.make(
  "ListPageView",
  {
    inboxPressed: Props.Reactive(Schema.String),
    archivePressed: Props.Reactive(Schema.String),
    onInbox: Props.Action,
    onArchive: Props.Action,
    loading: Props.Reactive(Schema.String),
    content: Props.Element,
  },
  (props) => (
    <section class="list-page">
      <h1>Mail</h1>
      <div class="folders">
        <button type="button" aria-pressed={props.inboxPressed} onClick={props.onInbox}>
          Inbox
        </button>
        <button type="button" aria-pressed={props.archivePressed} onClick={props.onArchive}>
          Archive
        </button>
      </div>
      <p>{props.loading}</p>
      {props.content}
    </section>
  ),
)

export const LoadedListView = View.make(
  "LoadedListView",
  {
    inboxUnread: Props.Reactive(Schema.String),
    archiveUnread: Props.Reactive(Schema.String),
    empty: Props.Reactive(Schema.String),
    list: Props.Element,
  },
  (props) => (
    <div class="loaded">
      <p>
        Inbox unread{" "}
        <span role="status" aria-label="Inbox unread">
          {props.inboxUnread}
        </span>
      </p>
      <p>
        Archive unread{" "}
        <span role="status" aria-label="Archive unread">
          {props.archiveUnread}
        </span>
      </p>
      <p>{props.empty}</p>
      {props.list}
    </div>
  ),
)

export const MessageListView = View.make(
  "MessageListView",
  { rows: Props.Element },
  (props) => (
    <ul role="list" aria-label="Messages">
      {props.rows}
    </ul>
  ),
)

export const MessageRowView = View.make(
  "MessageRowView",
  {
    link: Router.Link,
    subject: Props.Reactive(Schema.String),
    from: Props.Reactive(Schema.String),
    unread: Props.Reactive(Schema.String),
    archive: Props.Element,
  },
  (props) => (
    <li>
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.subject}
      </a>{" "}
      <span class="from">{props.from}</span> <span class="unread">{props.unread}</span>{" "}
      {props.archive}
    </li>
  ),
)

export const ArchiveButtonView = View.make(
  "ArchiveButtonView",
  { label: Props.Reactive(Schema.String), onArchive: Props.Action },
  (props) => (
    <button type="button" onClick={props.onArchive}>
      {props.label}
    </button>
  ),
)
