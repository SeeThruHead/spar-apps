import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { SalesPage } from "./SalesPage.tsx"
import { salesRoute } from "./routes.ts"

const NotFoundView = View.make("NotFound", {}, () => <p>Not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(salesRoute, SalesPage)],
      otherwise: NotFoundView,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="app">{props.page}</main>)
