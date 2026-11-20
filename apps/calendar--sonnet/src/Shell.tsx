import { Effect } from "effect"
import { Router, compose, withEffect } from "spar"
import { MonthPage } from "./MonthPage.tsx"
import { NotFoundBody } from "./NotFound.tsx"
import { home, monthRoute, todayParams } from "./routes.ts"

const Redirect = compose(
  withEffect(() =>
    Effect.flatMap(Effect.service(Router.Router), (router) =>
      router.replace(monthRoute, todayParams),
    ),
  ),
)(() => <p>Redirecting</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(home, Redirect), Router.on(monthRoute, MonthPage)],
      otherwise: NotFoundBody,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(withPage)((props) => <div class="app">{props.page}</div>)
