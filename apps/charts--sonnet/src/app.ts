import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { SalesQuery } from "./SalesQuery.ts"
import { SalesServer } from "./server/SalesServer.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = Layer.mergeAll(SalesQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provideMerge(SalesServer.layer),
)
