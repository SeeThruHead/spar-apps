import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { OrdersQuery } from "./OrdersQuery.ts"
import { Shell } from "./Shell.tsx"
import { ServerLive } from "./server/Server.ts"

export const Root = Shell

export const layer = Layer.mergeAll(OrdersQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provideMerge(ServerLive),
)
