import { Effect, pipe } from "effect"
import { Reactive, Router, View } from "spar"
import { ListPage } from "./ListPage.ts"
import { MailStore } from "./MailStore.ts"
import { MessagePage } from "./MessagePage.ts"
import { home, messageRoute } from "./routes.ts"
import { NotFoundPageView, ShellView, ToastBoxView } from "./ShellView.tsx"

const ToastBox = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* MailStore

    return { onUndo: store.commands.undone() }
  }),
)(ToastBoxView)

const syncText = (waiting: number): string => {
  if (waiting === 0) return "All changes saved"

  return waiting === 1 ? "Saving 1 change" : `Saving ${waiting} changes`
}

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* MailStore

    yield* store.commands.resumed()

    return {
      sync: Reactive.map(store.select.waiting, syncText),
      toast: yield* pipe(store.select.hasToast, Reactive.when(ToastBox, {})),
      page: yield* Router.outlet({
        routes: [Router.on(home, ListPage), Router.on(messageRoute, MessagePage)],
        otherwise: NotFoundPageView,
      }),
    }
  }),
)(ShellView)
