import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { ordersRoute } from "./Orders.ts"
import { OrdersPage } from "./OrdersPage.tsx"

const MissingView = View.make("MissingView", {}, () => <p>This page does not exist.</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(ordersRoute, OrdersPage)],
      otherwise: MissingView,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="app">{props.page}</main>)
