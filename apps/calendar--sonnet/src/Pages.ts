import { Effect } from "effect"
import { Router, View } from "spar"
import {
  MonthRouteView,
  NotFoundView,
  RedirectView,
  ShellView,
} from "./CalendarView.tsx"
import { MonthPage } from "./Month.ts"
import { parseMonth } from "./calendar.ts"
import { MonthParams, home, monthRoute, todayParams } from "./routes.ts"

export const NotFound = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return { today: router.link(monthRoute, todayParams) }
  }),
)(NotFoundView)

const Redirect = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* router.replace(monthRoute, todayParams)

    return {}
  }),
)(RedirectView)

const MonthRoute = View.taking(
  MonthParams.fields,
  Effect.fnUntraced(function* ({ year, month }) {
    const parsed = parseMonth(year, month)

    return {
      content:
        parsed === null
          ? yield* View.child(NotFound, {})
          : yield* View.child(MonthPage, parsed),
    }
  }),
)(MonthRouteView)

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, Redirect), Router.on(monthRoute, MonthRoute)],
        otherwise: NotFound,
      }),
    }
  }),
)(ShellView)
