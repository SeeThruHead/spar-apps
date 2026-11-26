import { Effect } from "effect"
import { Router, compose, withEffect, withStore } from "spar"
import { monthRoute } from "./routes.ts"

export const TodayPage = compose(
  withEffect(() =>
    Effect.flatMap(Effect.service(Router.Router), (router) =>
      router.replace(monthRoute, { year: "2026", month: "11" }),
    ),
  ),
)(() => <p>Opening today</p>)

export const NotFoundPage = compose(
  withStore(Router.Router, (router) => ({
    today: router.link(monthRoute, { year: "2026", month: "11" }),
  })),
)((props) => (
  <section>
    <h1>Page not found</h1>
    <a href={props.today.href} onClick={props.today.onClick}>
      Go to today
    </a>
  </section>
))
