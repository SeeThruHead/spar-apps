import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { BuildsQuery } from "./BuildsQuery.ts"
import { CallsStore } from "./CallsStore.ts"
import { Server } from "./server/Server.ts"

export { Root } from "./Pages.ts"

export const layer = BuildsQuery.live.pipe(
  Layer.provideMerge(
    Layer.mergeAll(CallsStore.layer(), Server.layer, Router.Router.layerBrowser),
  ),
)
