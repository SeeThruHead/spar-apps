import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { CartStore } from "./CartStore.ts"
import { Checkout } from "./Checkout.tsx"
import { OrderServer } from "./server/OrderServer.ts"
import { ServerOrdersQuery } from "./ServerOrders.ts"

export const Root = Checkout

export const layer = CartStore.layer.pipe(
  Layer.provideMerge(ServerOrdersQuery.live),
  Layer.provideMerge(OrderServer.layer),
)
