import { Effect } from "effect"
import { Router, compose } from "spar"
import { MonthPage } from "./MonthPage.tsx"
import { NotFoundPage, TodayPage } from "./Pages.tsx"
import { home, monthRoute } from "./routes.ts"

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(home, TodayPage), Router.on(monthRoute, MonthPage)],
      otherwise: NotFoundPage,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="calendar">{props.page}</main>)
