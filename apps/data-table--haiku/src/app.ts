import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { OrdersQuery } from "./Orders.ts"
import { OrdersServer } from "./server/orders.ts"

export { Root } from "./Root.tsx"

export const layer = Layer.mergeAll(OrdersQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(OrdersServer.layer),
)
