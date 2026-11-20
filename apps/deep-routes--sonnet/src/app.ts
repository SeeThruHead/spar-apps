import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { queries } from "./queries.ts"
import { Server } from "./server/Server.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = queries.pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
