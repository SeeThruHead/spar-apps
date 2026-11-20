import { Router, compose, withStore } from "spar"
import { todayParams } from "./domain.ts"
import { monthRoute } from "./routes.ts"

export const NotFound = compose(
  withStore(Router.Router, (router) => ({ today: router.link(monthRoute, todayParams) })),
)((props) => (
  <section>
    <h1>Page not found</h1>
    <a href={props.today.href} onClick={props.today.onClick}>
      Go to today
    </a>
  </section>
))
