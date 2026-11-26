import { Effect } from "effect"
import { Router, compose } from "spar"
import { filterRoute } from "./Sales.ts"
import { Dashboard, Missing } from "./SalesPage.tsx"

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(filterRoute, Dashboard)],
      otherwise: Missing,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <div class="app">{props.page}</div>)
