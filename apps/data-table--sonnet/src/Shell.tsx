import { Effect } from "effect"
import { Router, compose, withHandlers } from "spar"
import { ordersRoute } from "./Orders.ts"
import { OrdersPage } from "./OrdersPage.tsx"

const NotFound = compose(withHandlers(() => ({ message: "Not found" })))((props) => (
  <p>{props.message}</p>
))

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(ordersRoute, OrdersPage)],
      otherwise: NotFound,
    }),
    (page) => ({ page }),
  )

export const Shell = compose(withPage)((props) => <main>{props.page}</main>)
