import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { SalesQuery } from "./SalesQuery.ts"
import { Server } from "./server/Server.ts"

export { Root } from "./Shell.tsx"

export const layer = SalesQuery.live.pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
