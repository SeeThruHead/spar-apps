import { Effect } from "effect"
import { Router, View, compose } from "spar"
import { OrdersScreen } from "./OrdersScreen.tsx"
import { ordersRoute } from "./routes.ts"

const Missing = View.make("Missing", {}, () => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(ordersRoute, OrdersScreen)],
      otherwise: Missing,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <div class="app">{props.page}</div>)
