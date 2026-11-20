import { Effect, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import { ListPage } from "./ListPage.ts"
import { MailStore } from "./MailStore.ts"
import { MessagePage } from "./MessagePage.ts"
import { home, messageRoute } from "./routes.ts"
import { NotFoundView, ShellView, ToastView } from "./ShellView.tsx"

const syncText = (count: number): string =>
  count === 0
    ? "All changes saved"
    : count === 1
      ? "Saving 1 change"
      : `Saving ${count} changes`

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* MailStore

    yield* store.commands.resumed()

    return {
      sync: Reactive.map(store.select.waiting, syncText),
      toast: yield* pipe(
        Reactive.map(store.select.toast, (id) => id !== null),
        Reactive.when(ToastView, { onUndo: store.commands.undone() }),
      ),
      page: yield* Router.outlet({
        routes: [Router.on(home, ListPage), Router.on(messageRoute, MessagePage)],
        otherwise: NotFoundView,
      }),
    }
  }),
)(ShellView)
