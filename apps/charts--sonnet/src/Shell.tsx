import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { Dashboard } from "./Dashboard.tsx"
import { salesRoute } from "./routes.ts"

const MissingPage = View.make("MissingPage", {}, () => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(salesRoute, Dashboard)],
      otherwise: MissingPage,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(withPage)((props) => <div class="app">{props.page}</div>)
