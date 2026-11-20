import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { SalesPage } from "./SalesPage.tsx"
import { salesRoute } from "./routes.ts"

const MissingView = View.make("MissingSales", {}, () => <p>Nothing is shown at this address.</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(salesRoute, SalesPage)],
      otherwise: MissingView,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => (
  <main class="dashboard">
    <h1>Sales</h1>
    <div class="page">{props.page}</div>
  </main>
))
