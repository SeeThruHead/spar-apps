import { Effect } from "effect"
import {
  For,
  Query,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withHandlers,
  withQuery,
  withStore,
  withUiState,
} from "spar"
import { withMailActions } from "./actions.ts"
import { Folder, type Message } from "./domain.ts"
import { type Move, MailStore } from "./MailStore.ts"
import { MessagesQuery } from "./queries.ts"
import { messageRoute } from "./routes.ts"
import { ViewStore } from "./ViewStore.ts"

type Shown = {
  readonly id: number
  readonly from: string
  readonly subject: string
  readonly folder: Folder
  readonly unread: boolean
}

const folderOf = (message: Message, moves: ReadonlyArray<Move>): Folder =>
  moves.findLast((move) => move.id === message.id)?.folder ?? message.folder

const shownOf = (
  all: ReadonlyArray<Message>,
  moves: ReadonlyArray<Move>,
  read: ReadonlyArray<number>,
): ReadonlyArray<Shown> =>
  all.map((message) => ({
    id: message.id,
    from: message.from,
    subject: message.subject,
    folder: folderOf(message, moves),
    unread: !message.read && !read.includes(message.id),
  }))

const unreadIn = (all: ReadonlyArray<Shown>, folder: Folder): number =>
  all.filter((row) => row.folder === folder && row.unread).length

const withRows = (props: {
  readonly messages: Query.Handle<ReadonlyArray<Message>, string>
  readonly folder: Reactive.Reactive<Folder>
  readonly moves: Reactive.Reactive<ReadonlyArray<Move>>
  readonly read: Reactive.Reactive<ReadonlyArray<number>>
}) =>
  Effect.gen(function* () {
    const overlays = yield* Reactive.zip(props.moves, props.read)
    const pairs = yield* Reactive.zip(props.messages.value, overlays)
    const shown = Reactive.map(pairs, ([loaded, [moves, read]]) =>
      shownOf(loaded ?? [], moves, read),
    )
    const folded = yield* Reactive.zip(shown, props.folder)

    return {
      shown,
      rows: Reactive.map(folded, ([all, folder]) => all.filter((row) => row.folder === folder)),
    }
  })

export const ListPage = compose(
  withQuery("messages", MessagesQuery, () => undefined),
  withUiState("folder", Folder, "Inbox"),
  withStore(MailStore, (mail) => ({ moves: mail.select.moves })),
  withStore(ViewStore, (view) => ({ read: view.select.read })),
  withStore(Router.Router, (router) => ({
    linkTo: (id: number) => router.link(messageRoute, { id: String(id) }),
  })),
  withMailActions,
  withRows,
  withHandlers((props) => ({
    loaded: Reactive.map(props.messages.status, (status) => status === "loaded"),
    loading: Reactive.map(props.messages.status, (status) => status !== "loaded"),
    inbox: Reactive.map(props.folder, (folder) => folder === "Inbox"),
    inboxPressed: Reactive.map(props.folder, (folder) => String(folder === "Inbox")),
    archivePressed: Reactive.map(props.folder, (folder) => String(folder === "Archive")),
    inboxUnread: Reactive.map(props.shown, (all) => unreadIn(all, "Inbox")),
    archiveUnread: Reactive.map(props.shown, (all) => unreadIn(all, "Archive")),
    hasRows: Reactive.map(props.rows, (all) => all.length > 0),
    noRows: Reactive.map(props.rows, (all) => all.length === 0),
    showInbox: UiState.set(props.folder, "Inbox"),
    showArchive: UiState.set(props.folder, "Archive"),
  })),
)((props) => (
  <section class="inbox">
    <h1>Mail</h1>
    <p class="folders">
      <button type="button" aria-pressed={props.inboxPressed} onClick={props.showInbox}>
        Inbox
      </button>{" "}
      <button type="button" aria-pressed={props.archivePressed} onClick={props.showArchive}>
        Archive
      </button>
    </p>
    <Show when={props.loading}>
      <p>Loading messages</p>
    </Show>
    <Show when={props.loaded}>
      <div>
        <p>
          <span role="status" aria-label="Inbox unread">
            {props.inboxUnread}
          </span>{" "}
          <span role="status" aria-label="Archive unread">
            {props.archiveUnread}
          </span>
        </p>
        <Show when={props.hasRows}>
          <ul role="list" aria-label="Messages">
            <For each={props.rows} by={(row) => String(row.id)}>
              {(row, key) => (
                <li>
                  <a
                    href={props.linkTo(Number(key)).href}
                    onClick={props.linkTo(Number(key)).onClick}
                  >
                    {Reactive.map(row, (now) => now.subject)}
                  </a>{" "}
                  <span>{Reactive.map(row, (now) => now.from)}</span>{" "}
                  <Show when={Reactive.map(row, (now) => now.unread)}>
                    <span>Unread</span>
                  </Show>{" "}
                  <Show when={props.inbox}>
                    <button type="button" onClick={props.archive(Number(key))}>
                      Archive {Reactive.map(row, (now) => now.subject)}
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
      </div>
    </Show>
  </section>
))
