import { Effect } from "effect"
import { Router, compose, withEffect, withStore } from "spar"
import { MonthPage } from "./Month.tsx"
import { home, monthRoute, todayParams } from "./routes.ts"

const RedirectPage = compose(
  withStore(Router.Router, (router) => ({ toToday: router.replace(monthRoute, todayParams) })),
  withEffect((props: { readonly toToday: Effect.Effect<void> }) => props.toToday),
)((_props) => <p>Going to today</p>)

const NotFoundPage = compose(
  withStore(Router.Router, (router) => ({ today: router.link(monthRoute, todayParams) })),
)((props) => (
  <section class="not-found">
    <h1>Page not found</h1>
    <a href={props.today.href} onClick={props.today.onClick}>
      Go to today
    </a>
  </section>
))

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(home, RedirectPage), Router.on(monthRoute, MonthPage)],
      otherwise: NotFoundPage,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <div class="app">{props.page}</div>)
