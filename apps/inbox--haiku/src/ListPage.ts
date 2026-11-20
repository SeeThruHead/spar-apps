import { Effect, pipe } from "effect"
import { Reactive, Router, UiState, View } from "spar"
import { Folder } from "./domain.ts"
import { MailStore } from "./MailStore.ts"
import {
  ArchiveRowView,
  InboxRowView,
  ListPageView,
  LoadedView,
  LoadingView,
  MessageListView,
  NoMessagesView,
} from "./ListPageView.tsx"
import { MessagesQuery } from "./Queries.ts"
import { messageRoute } from "./routes.ts"
import type { Shown } from "./Shown.ts"
import { shownAll, unreadIn } from "./Shown.ts"

export const ListPage = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* MailStore
    const router = yield* Router.Router
    const messages = yield* MessagesQuery.ask()
    const folder = yield* UiState.make("folder", Folder, "Inbox")
    const answer = yield* Reactive.zip(messages.value, store.select.snapshot)
    const shown = Reactive.map(answer, ([loaded, state]) => shownAll(loaded ?? [], state))
    const inbox = Reactive.map(shown, (all) => all.filter((item) => item.folder === "Inbox"))
    const archive = Reactive.map(shown, (all) => all.filter((item) => item.folder === "Archive"))

    const inboxRows = yield* pipe(
      inbox,
      Reactive.mapBy((item: Shown) => String(item.id), InboxRowView, (item, key) => ({
        subject: Reactive.map(item, (now) => now.subject),
        from: Reactive.map(item, (now) => now.from),
        unread: Reactive.map(item, (now) => (now.unread ? "Unread" : "")),
        link: router.link(messageRoute, { id: key }),
        onArchive: store.commands.archived({ id: Number(key) }),
      })),
    )

    const archiveRows = yield* pipe(
      archive,
      Reactive.mapBy((item: Shown) => String(item.id), ArchiveRowView, (item, key) => ({
        subject: Reactive.map(item, (now) => now.subject),
        from: Reactive.map(item, (now) => now.from),
        unread: Reactive.map(item, (now) => (now.unread ? "Unread" : "")),
        link: router.link(messageRoute, { id: key }),
      })),
    )

    const onInbox = yield* Reactive.zip(folder, inbox)
    const onArchive = yield* Reactive.zip(folder, archive)

    const inboxList = yield* pipe(
      Reactive.map(onInbox, ([chosen, rows]) => chosen === "Inbox" && rows.length > 0),
      Reactive.when(MessageListView, { rows: inboxRows }),
    )
    const inboxEmpty = yield* pipe(
      Reactive.map(onInbox, ([chosen, rows]) => chosen === "Inbox" && rows.length === 0),
      Reactive.when(NoMessagesView, {}),
    )
    const archiveList = yield* pipe(
      Reactive.map(onArchive, ([chosen, rows]) => chosen === "Archive" && rows.length > 0),
      Reactive.when(MessageListView, { rows: archiveRows }),
    )
    const archiveEmpty = yield* pipe(
      Reactive.map(onArchive, ([chosen, rows]) => chosen === "Archive" && rows.length === 0),
      Reactive.when(NoMessagesView, {}),
    )

    const loading = yield* pipe(
      Reactive.map(messages.status, (status) => status !== "loaded"),
      Reactive.when(LoadingView, {}),
    )
    const loaded = yield* pipe(
      Reactive.map(messages.status, (status) => status === "loaded"),
      Reactive.when(LoadedView, {
        inboxUnread: Reactive.map(shown, (all) => unreadIn(all, "Inbox")),
        archiveUnread: Reactive.map(shown, (all) => unreadIn(all, "Archive")),
        inboxList,
        inboxEmpty,
        archiveList,
        archiveEmpty,
      }),
    )

    return {
      folder,
      inboxPressed: Reactive.map(folder, (chosen) => String(chosen === "Inbox")),
      archivePressed: Reactive.map(folder, (chosen) => String(chosen === "Archive")),
      loading,
      loaded,
    }
  }),
)(ListPageView)
