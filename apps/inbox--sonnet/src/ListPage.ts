import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, Router, UiState, View } from "spar"
import { Folder, Message, effective } from "./api.ts"
import {
  ArchiveButtonView,
  ListPageView,
  LoadedListView,
  MessageListView,
  MessageRowView,
} from "./ListPageView.tsx"
import { MailStore } from "./MailStore.ts"
import { MessagesQuery } from "./queries.ts"
import { messageRoute } from "./routes.ts"

const ArchiveButton = View.taking(
  { id: Schema.String, label: Props.Reactive(Schema.String) },
  Effect.fnUntraced(function* ({ id, label }) {
    const store = yield* MailStore

    return { label, onArchive: store.commands.archived({ id: Number(id) }) }
  }),
)(ArchiveButtonView)

const MessageRow = View.taking(
  { id: Schema.String, item: Props.Reactive(Message) },
  Effect.fnUntraced(function* ({ id, item }) {
    const router = yield* Router.Router

    return {
      link: router.link(messageRoute, { id }),
      subject: Reactive.map(item, (message) => message.subject),
      from: Reactive.map(item, (message) => message.from),
      unread: Reactive.map(item, (message) => (message.read ? "" : "Unread")),
      archive: yield* pipe(
        Reactive.map(item, (message) => message.folder === "Inbox"),
        Reactive.when(ArchiveButton, {
          id,
          label: Reactive.map(item, (message) => `Archive ${message.subject}`),
        }),
      ),
    }
  }),
)(MessageRowView)

const MessageList = View.taking(
  { rows: Props.Element },
  ({ rows }) => Effect.succeed({ rows }),
)(MessageListView)

const LoadedList = View.taking(
  { folder: Props.Reactive(Folder) },
  Effect.fnUntraced(function* ({ folder }) {
    const store = yield* MailStore
    const messages = yield* MessagesQuery.ask()
    const model = yield* Reactive.zip(messages.value, store.select.model)
    const all = Reactive.map(model, ([base, state]) =>
      effective(base ?? [], state.changes, state.readIds),
    )
    const chosen = yield* Reactive.zip(all, folder)
    const visible = Reactive.map(chosen, ([list, now]) =>
      list.filter((message) => message.folder === now),
    )
    const unread = (name: Folder) =>
      Reactive.map(all, (list) =>
        String(list.filter((message) => message.folder === name && !message.read).length),
      )
    const rows = yield* pipe(
      visible,
      Reactive.mapBy(
        (message: Message) => String(message.id),
        MessageRow,
        (item, id) => ({ id, item }),
      ),
    )

    return {
      inboxUnread: unread("Inbox"),
      archiveUnread: unread("Archive"),
      empty: Reactive.map(visible, (list) => (list.length === 0 ? "No messages" : "")),
      list: yield* pipe(
        Reactive.map(visible, (list) => list.length > 0),
        Reactive.when(MessageList, { rows }),
      ),
    }
  }),
)(LoadedListView)

export const ListPage = View.connect(
  Effect.fnUntraced(function* () {
    const folder = yield* UiState.make("folder", Folder, "Inbox")
    const messages = yield* MessagesQuery.ask()
    const loaded = Reactive.map(messages.value, (found) => found !== null)

    return {
      inboxPressed: Reactive.map(folder, (now) => String(now === "Inbox")),
      archivePressed: Reactive.map(folder, (now) => String(now === "Archive")),
      onInbox: UiState.set(folder, "Inbox"),
      onArchive: UiState.set(folder, "Archive"),
      loading: Reactive.map(loaded, (done) => (done ? "" : "Loading messages")),
      content: yield* pipe(loaded, Reactive.when(LoadedList, { folder })),
    }
  }),
)(ListPageView)
