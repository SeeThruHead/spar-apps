import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { salesRoute } from "./routes.ts"
import { SalesPage } from "./SalesPage.tsx"

const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(salesRoute, SalesPage)],
      otherwise: MissingView,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="app">{props.page}</main>)
