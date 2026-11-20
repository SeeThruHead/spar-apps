import { Effect, Schema } from "effect"
import { Reactive, Router, Show, compose, withEffect, withProps } from "spar"
import { MonthPage } from "./MonthPage.tsx"
import { NotFound } from "./NotFound.tsx"
import { parseMonth, todayParams } from "./domain.ts"
import { home, monthRoute } from "./routes.ts"

const withValid = (props: { readonly year: string; readonly month: string }) => {
  const valid = parseMonth(props.year, props.month) !== null

  return Effect.succeed({ valid: Reactive.succeed(valid), invalid: Reactive.succeed(!valid) })
}

const MonthRoute = compose(
  withProps({ year: Schema.String, month: Schema.String }),
  withValid,
)((props) => (
  <div>
    <Show when={props.valid}>
      <MonthPage year={props.year} month={props.month} />
    </Show>
    <Show when={props.invalid}>
      <NotFound />
    </Show>
  </div>
))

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
      routes: [Router.on(home, Redirect), Router.on(monthRoute, MonthRoute)],
      otherwise: NotFound,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(withPage)((props) => <main class="app">{props.page}</main>)
