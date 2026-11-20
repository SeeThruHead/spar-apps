import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { OrdersQuery } from "./OrdersQuery.ts"
import { Orders } from "./server/orders.ts"

export { Root } from "./OrdersPage.tsx"

export const layer = Layer.mergeAll(OrdersQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(Orders.layer),
)
