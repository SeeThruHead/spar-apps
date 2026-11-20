import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { OrdersQuery } from "./Orders.ts"
import { Server } from "./server/Server.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = OrdersQuery.live.pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
