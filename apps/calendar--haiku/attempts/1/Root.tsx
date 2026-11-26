import { Effect } from "effect"
import { Router, compose, withEffect, withStore } from "spar"
import { MonthPage } from "./MonthPage.tsx"
import { home, monthRoute } from "./routes.ts"

const RedirectView = compose(
  withEffect(() =>
    Effect.flatMap(Router.Router, (router) =>
      router.replace(monthRoute, { year: "2026", month: "11" }),
    ),
  ),
)(() => <p>Opening today</p>)

const NotFoundView = compose(
  withStore(Router.Router, (router) => ({
    today: router.link(monthRoute, { year: "2026", month: "11" }),
  })),
)((props) => (
  <section>
    <h1>Page not found</h1>
    <p>
      <a href={props.today.href} onClick={props.today.onClick}>
        Go to today
      </a>
    </p>
  </section>
))

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(home, RedirectView), Router.on(monthRoute, MonthPage)],
      otherwise: NotFoundView,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="app">{props.page}</main>)
