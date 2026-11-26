import { Layer } from "effect"
import "./styles.css"
import { CartStore } from "./CartStore.ts"
import { OrdersQuery } from "./Orders.ts"
import { Page } from "./Page.tsx"
import { Server } from "./server/Server.ts"

export const Root = Page

export const layer = Layer.mergeAll(CartStore.layer, OrdersQuery.live).pipe(
  Layer.provideMerge(Server.layer),
)
