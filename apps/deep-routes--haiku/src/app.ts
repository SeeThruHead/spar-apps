import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { Root as HandbookRoot } from "./Root.tsx"
import { queries } from "./queries.ts"
import { Server } from "./server/Server.ts"

export const Root = HandbookRoot

export const layer = queries.pipe(
  Layer.provide(Server.layer),
  Layer.provideMerge(Router.Router.layerBrowser),
)
