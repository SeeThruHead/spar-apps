import { Layer } from "effect"
import { CartStoreLive } from "./CartStore.ts"
import { OrdersQuery } from "./Orders.ts"
import { CheckoutServer } from "./server/Server.ts"
import "./styles.css"

export { Root } from "./Root.tsx"

export const layer = CartStoreLive.pipe(
  Layer.provideMerge(OrdersQuery.live),
  Layer.provideMerge(CheckoutServer.layer),
)
