import { Schema } from "effect"
import { Props, Router, UiState, View } from "spar"
import { Folder } from "./domain.ts"

export const LoadingView = View.make("LoadingView", {}, () => <p>Loading messages</p>)

export const NoMessagesView = View.make("NoMessagesView", {}, () => <p>No messages</p>)

export const ListPageView = View.make(
  "ListPageView",
  {
    folder: Props.State(Folder),
    inboxPressed: Props.Reactive(Schema.String),
    archivePressed: Props.Reactive(Schema.String),
    loading: Props.Element,
    loaded: Props.Element,
  },
  ({ folder, inboxPressed, archivePressed, loading, loaded }) => (
    <section>
      <h1>Mail</h1>
      <div>
        <button aria-pressed={inboxPressed} onClick={UiState.set(folder, "Inbox")}>
          Inbox
        </button>
        <button aria-pressed={archivePressed} onClick={UiState.set(folder, "Archive")}>
          Archive
        </button>
      </div>
      {loading}
      {loaded}
    </section>
  ),
)

export const LoadedView = View.make(
  "LoadedView",
  {
    inboxUnread: Props.Reactive(Schema.Int),
    archiveUnread: Props.Reactive(Schema.Int),
    inboxList: Props.Element,
    inboxEmpty: Props.Element,
    archiveList: Props.Element,
    archiveEmpty: Props.Element,
  },
  ({ inboxUnread, archiveUnread, inboxList, inboxEmpty, archiveList, archiveEmpty }) => (
    <div>
      <p role="status" aria-label="Inbox unread">
        {inboxUnread}
      </p>
      <p role="status" aria-label="Archive unread">
        {archiveUnread}
      </p>
      {inboxList}
      {inboxEmpty}
      {archiveList}
      {archiveEmpty}
    </div>
  ),
)

export const MessageListView = View.make(
  "MessageListView",
  { rows: Props.Element },
  ({ rows }) => (
    <ul role="list" aria-label="Messages">
      {rows}
    </ul>
  ),
)

export const InboxRowView = View.make(
  "InboxRowView",
  {
    subject: Props.Reactive(Schema.String),
    from: Props.Reactive(Schema.String),
    unread: Props.Reactive(Schema.String),
    link: Router.Link,
    onArchive: Props.Action,
  },
  ({ subject, from, unread, link, onArchive }) => (
    <li>
      <a href={link.href} onClick={link.onClick}>
        {subject}
      </a>
      <span>{from}</span>
      <span>{unread}</span>
      <button onClick={onArchive}>Archive {subject}</button>
    </li>
  ),
)

export const ArchiveRowView = View.make(
  "ArchiveRowView",
  {
    subject: Props.Reactive(Schema.String),
    from: Props.Reactive(Schema.String),
    unread: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  ({ subject, from, unread, link }) => (
    <li>
      <a href={link.href} onClick={link.onClick}>
        {subject}
      </a>
      <span>{from}</span> <span>{unread}</span>
    </li>
  ),
)
