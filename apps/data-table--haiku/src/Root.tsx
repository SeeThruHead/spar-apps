import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { OrdersPage } from "./OrdersPage.tsx"
import { ordersRoute } from "./routes.ts"

const NotFound = View.make("NotFound", {}, () => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(ordersRoute, OrdersPage)],
      otherwise: NotFound,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="app">{props.page}</main>)
