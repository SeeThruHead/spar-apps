import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { SalesQuery } from "./query.ts"
import { SalesServer } from "./server/SalesServer.ts"

export { Root } from "./Dashboard.tsx"

export const layer = Layer.mergeAll(
  SalesQuery.live.pipe(Layer.provide(SalesServer.layer)),
  Router.Router.layerBrowser,
)
