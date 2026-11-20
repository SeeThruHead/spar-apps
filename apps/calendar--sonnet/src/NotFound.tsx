import { Effect, Schema } from "effect"
import { Router, compose, withProps } from "spar"
import { monthRoute, todayParams } from "./routes.ts"

const withToday = () =>
  Effect.map(Effect.service(Router.Router), (router) => ({
    today: router.link(monthRoute, todayParams),
  }))

export const NotFoundBody = compose(withToday)((props) => (
  <main>
    <h1>Page not found</h1>
    <a href={props.today.href} onClick={props.today.onClick}>
      Go to today
    </a>
  </main>
))

export const NotFoundForMonth = compose(
  withProps({ year: Schema.String, month: Schema.String }),
)(() => <NotFoundBody />)
