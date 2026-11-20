import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrdersServer } from "./server/OrdersServer.ts"
import { Root as Page } from "./Root.tsx"

export const Root = Page

export const layer = Layer.mergeAll(OrdersQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(OrdersServer.layer),
)
