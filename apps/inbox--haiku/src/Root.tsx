import { Effect } from "effect"
import { For, Reactive, Router, View, compose, withQuery, withStore } from "spar"
import { withMailActions } from "./actions.ts"
import { MailStore } from "./MailStore.ts"
import { ListPage } from "./ListPage.tsx"
import { MessagePage } from "./MessagePage.tsx"
import { MessagesQuery } from "./queries.ts"
import { listRoute, messageRoute } from "./routes.ts"
import { ViewStore } from "./ViewStore.ts"

const syncText = (waiting: number): string =>
  waiting === 0
    ? "All changes saved"
    : `Saving ${waiting} ${waiting === 1 ? "change" : "changes"}`

const Missing = View.make("MissingPage", {}, () => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(listRoute, ListPage), Router.on(messageRoute, MessagePage)],
      otherwise: Missing,
    }),
    (page) => ({ page }),
  )

export const Root = compose(
  withQuery("messages", MessagesQuery, () => undefined),
  withStore(MailStore, (mail) => ({ waiting: mail.select.waiting })),
  withStore(ViewStore, (view) => ({ toasts: view.select.toasts })),
  withMailActions,
  withPage,
)((props) => (
  <div class="app">
    <header class="top">
      <div role="status" aria-label="Sync">
        {Reactive.map(props.waiting, syncText)}
      </div>
    </header>
    <main>{props.page}</main>
    <div class="toasts">
      <For each={props.toasts} by={(id) => String(id)}>
        {(_id, key) => (
          <div role="status" aria-label="Notification">
            Message archived{" "}
            <button type="button" onClick={props.undo(Number(key))}>
              Undo
            </button>
          </div>
        )}
      </For>
    </div>
  </div>
))
