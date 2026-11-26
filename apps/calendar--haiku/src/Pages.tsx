import { Effect } from "effect"
import { Router, compose } from "spar"
import { monthRoute } from "./routes.ts"

export const Home = compose(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router
    yield* router.replace(monthRoute, { year: "2026", month: "11" })
    return {}
  }),
)(() => <p>Opening today</p>)

export const NotFound = compose(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router
    return { today: router.link(monthRoute, { year: "2026", month: "11" }) }
  }),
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
