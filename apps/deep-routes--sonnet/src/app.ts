import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { Handbook } from "./Handbook.tsx"
import { queries } from "./queries.ts"
import { Server } from "./server/Server.ts"

export const Root = Handbook

export const layer = queries.pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
