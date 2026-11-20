import { Effect } from "effect"
import { Router, Show, View, compose, withEffect, withStore } from "spar"
import { ListPage } from "./ListPage.tsx"
import { MailStore } from "./MailStore.ts"
import { MessagePage } from "./MessagePage.tsx"
import { home, messageRoute } from "./routes.ts"

const MissingView = View.make("Missing", {}, () => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(home, ListPage), Router.on(messageRoute, MessagePage)],
      otherwise: MissingView,
    }),
    (page) => ({ page }),
  )

const resumeSending = () =>
  Effect.gen(function* () {
    const store = yield* MailStore

    yield* store.commands.resumed()
  })

export const Shell = compose(
  withStore(MailStore, (store) => ({
    sync: store.select.sync,
    hasNotice: store.select.hasNotice,
    onUndo: store.commands.undone(),
  })),
  withEffect(resumeSending),
  withPage,
)((props) => (
  <div class="shell">
    <header>
      <div role="status" aria-label="Sync">
        {props.sync}
      </div>
    </header>
    <main>{props.page}</main>
    <Show when={props.hasNotice}>
      <div role="status" aria-label="Notification" class="toast">
        <span>Message archived</span>{" "}
        <button type="button" onClick={props.onUndo}>
          Undo
        </button>
      </div>
    </Show>
  </div>
))
