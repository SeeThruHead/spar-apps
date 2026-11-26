import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { OrdersPage } from "./OrdersPage.tsx"
import { ordersRoute } from "./routes.ts"

const MissingView = View.make("MissingView", {}, () => <p>Nothing is shown at this address.</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(ordersRoute, OrdersPage)],
      otherwise: MissingView,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="app">{props.page}</main>)
