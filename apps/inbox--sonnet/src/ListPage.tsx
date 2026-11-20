import { Effect } from "effect"
import {
  For,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withHandlers,
  withStore,
  withUiState,
} from "spar"
import { Folder } from "./domain.ts"
import type { Message } from "./domain.ts"
import { MailStore, effective } from "./MailStore.ts"
import { ListQuery } from "./Queries.ts"
import { messageRoute } from "./routes.ts"

type Row = {
  readonly id: string
  readonly from: string
  readonly subject: string
  readonly unread: boolean
  readonly archivable: boolean
}

const rowOf = (message: Message): Row => ({
  id: message.id,
  from: message.from,
  subject: message.subject,
  unread: !message.read,
  archivable: message.folder === "Inbox",
})

const unreadIn = (messages: ReadonlyArray<Message> | null, folder: Folder): string =>
  String((messages ?? []).filter((message) => message.folder === folder && !message.read).length)

const holds = (messages: ReadonlyArray<Message> | null, folder: Folder): boolean =>
  messages !== null && messages.some((message) => message.folder === folder)

const pressed = (current: Folder, folder: Folder): "true" | "false" =>
  current === folder ? "true" : "false"

const withInbox = Effect.fnUntraced(function* (props: {
  readonly folder: Reactive.Reactive<Folder>
}) {
  const store = yield* MailStore
  const list = yield* ListQuery.ask()
  const raw = yield* Reactive.zip(list.value, store.select.mail)
  const merged = Reactive.map(raw, ([messages, state]) =>
    messages === null ? null : effective(messages, state),
  )
  const both = yield* Reactive.zip(merged, props.folder)

  return {
    loading: Reactive.map(merged, (all) => all === null),
    loaded: Reactive.map(merged, (all) => all !== null),
    inboxUnread: Reactive.map(merged, (all) => unreadIn(all, "Inbox")),
    archiveUnread: Reactive.map(merged, (all) => unreadIn(all, "Archive")),
    shown: Reactive.map(both, ([all, folder]) =>
      (all ?? []).filter((message) => message.folder === folder).map(rowOf),
    ),
    hasRows: Reactive.map(both, ([all, folder]) => holds(all, folder)),
    noRows: Reactive.map(both, ([all, folder]) => all !== null && !holds(all, folder)),
  }
})

export const ListPage = compose(
  withUiState("folder", Folder, "Inbox"),
  withHandlers((props) => ({
    onShowInbox: UiState.set(props.folder, "Inbox"),
    onShowArchive: UiState.set(props.folder, "Archive"),
    inboxPressed: Reactive.map(props.folder, (current) => pressed(current, "Inbox")),
    archivePressed: Reactive.map(props.folder, (current) => pressed(current, "Archive")),
  })),
  withInbox,
  withStore(MailStore, (store) => ({
    onArchiveMessage: (id: string) => store.commands.archived(id),
  })),
  withStore(Router.Router, (router) => ({
    linkTo: (id: string) => router.link(messageRoute, { id }),
  })),
)((props) => (
  <section class="page">
    <h1>Mail</h1>
    <div class="folders">
      <button type="button" aria-pressed={props.inboxPressed} onClick={props.onShowInbox}>
        Inbox
      </button>
      <button type="button" aria-pressed={props.archivePressed} onClick={props.onShowArchive}>
        Archive
      </button>
    </div>
    <Show when={props.loading}>
      <p>Loading messages</p>
    </Show>
    <Show when={props.loaded}>
      <div class="counts">
        <span role="status" aria-label="Inbox unread">
          {props.inboxUnread}
        </span>
        <span role="status" aria-label="Archive unread">
          {props.archiveUnread}
        </span>
      </div>
    </Show>
    <Show when={props.hasRows}>
      <ul role="list" aria-label="Messages">
        <For each={props.shown} by={(row) => row.id}>
          {(item, key) => (
            <li>
              <a href={props.linkTo(key).href} onClick={props.linkTo(key).onClick}>
                {Reactive.map(item, (row) => row.subject)}
              </a>{" "}
              <span class="from">{Reactive.map(item, (row) => row.from)}</span>{" "}
              <Show when={Reactive.map(item, (row) => row.unread)}>
                <span class="unread">Unread</span>
              </Show>
              <Show when={Reactive.map(item, (row) => row.archivable)}>
                <button
                  type="button"
                  aria-label={Reactive.map(item, (row) => `Archive ${row.subject}`)}
                  onClick={props.onArchiveMessage(key)}
                >
                  Archive
                </button>
              </Show>
            </li>
          )}
        </For>
      </ul>
    </Show>
    <Show when={props.noRows}>
      <p>No messages</p>
    </Show>
  </section>
))
