import "./styles.css"
import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import { OrdersPage } from "./OrdersPage.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { MissingView, RootView } from "./RootView.tsx"
import { ordersRoute } from "./routes.ts"
import { OrdersServer } from "./server/OrdersServer.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.live(ordersRoute, OrdersPage)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)

export const layer = Layer.mergeAll(OrdersQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(OrdersServer.layer),
)
