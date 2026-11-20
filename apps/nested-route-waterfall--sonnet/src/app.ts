import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { PageQuery, SpaceQuery } from "./queries.ts"
import { Server } from "./server/Server.ts"
import { Wiki } from "./Wiki.ts"

export const Root = Wiki

export const layer = Layer.mergeAll(SpaceQuery.live, PageQuery.live).pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
