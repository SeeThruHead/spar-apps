import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { Cart } from "./Cart.tsx"
import { CartStore, OrdersQuery, placesOrder } from "./CartStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Cart

export const layer = CartStore.layer([
  placesOrder,
  OrdersQuery.invalidatedBy(CartStore.actions.orderPlaced),
]).pipe(
  Layer.provideMerge(OrdersQuery.live),
  Layer.provide(Server.layer),
)
