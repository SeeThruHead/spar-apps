import { Effect } from "effect"
import { Router, compose } from "spar"
import { MonthPage } from "./MonthPage.tsx"
import { TODAY_PARAMS, home, monthRoute } from "./routes.ts"

const withRedirect = () =>
  Effect.gen(function* () {
    const router = yield* Effect.service(Router.Router)
    yield* router.replace(monthRoute, TODAY_PARAMS)

    return {}
  })

const Home = compose(withRedirect)(() => <p>Opening today</p>)

const withToday = () =>
  Effect.gen(function* () {
    const router = yield* Effect.service(Router.Router)

    return { today: router.link(monthRoute, TODAY_PARAMS) }
  })

const Missing = compose(withToday)((props) => (
  <section>
    <h1>Page not found</h1>
    <a href={props.today.href} onClick={props.today.onClick}>
      Go to today
    </a>
  </section>
))

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.on(home, Home), Router.on(monthRoute, MonthPage)],
      otherwise: Missing,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="app">{props.page}</main>)
