import { Effect } from "effect"
import { Router, View } from "spar"
import { MonthPage } from "./MonthPage.ts"
import { home, monthRoute } from "./routes.ts"
import { NotFoundView, RedirectView, RootView } from "./RootView.tsx"

export const Redirect = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* router.replace(monthRoute, { year: "2026", month: "11" })

    return { label: "Opening today" }
  }),
)(RedirectView)

export const NotFound = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return { today: router.link(monthRoute, { year: "2026", month: "11" }) }
  }),
)(NotFoundView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, Redirect), Router.on(monthRoute, MonthPage)],
        otherwise: NotFound,
      }),
    }
  }),
)(RootView)
