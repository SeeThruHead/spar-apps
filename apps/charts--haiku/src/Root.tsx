import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { salesRoute } from "./routes.ts"
import { SalesPage } from "./SalesPage.tsx"

const Missing = View.make("Missing", {}, () => <p>There is no page at this address.</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(salesRoute, SalesPage)],
      otherwise: Missing,
    }),
    (page) => ({ page }),
  )

export const RootComponent = compose(withPage)((props) => (
  <main class="app">{props.page}</main>
))
