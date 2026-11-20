import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { OrdersPageView } from "./Orders.tsx"
import { ordersRoute } from "./routes.ts"

const MissingView = View.make("Missing", {}, () => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(ordersRoute, OrdersPageView)],
      otherwise: MissingView,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(withPage)((props) => <div class="shell">{props.page}</div>)
