import { Layer } from "effect"
import "@spar/ui/styles.css"
import "./styles.css"
import { Page } from "./Cart.tsx"
import { CartStoreLive } from "./CartStore.ts"
import { ServerOrdersQuery } from "./ServerOrders.ts"
import { Server } from "./server/Server.ts"

export const Root = Page

export const layer = CartStoreLive.pipe(
  Layer.provideMerge(ServerOrdersQuery.live),
  Layer.provideMerge(Server.layer),
)
