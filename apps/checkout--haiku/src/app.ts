import { Layer } from "effect"
import { CartStore, placeOrder } from "./CartStore.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export { Root } from "./Checkout.tsx"

export const layer = CartStore.layer([
  placeOrder,
  OrdersQuery.invalidatedBy(CartStore.actions.placed),
]).pipe(Layer.provideMerge(OrdersQuery.live), Layer.provide(Server.layer))
