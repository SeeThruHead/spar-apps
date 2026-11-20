import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { RootComponent } from "./Root.tsx"
import { SalesQuery } from "./SalesQuery.ts"
import { SalesServer } from "./server/sales.ts"

export const Root = RootComponent

export const layer = SalesQuery.live.pipe(
  Layer.provideMerge(Layer.mergeAll(SalesServer.layer, Router.Router.layerBrowser)),
)
