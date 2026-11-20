import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { PageQuery, SpaceQuery } from "./queries.ts"
import { Wiki } from "./server/Wiki.ts"

export { Root } from "./Root.ts"

export const layer = Layer.mergeAll(SpaceQuery.live, PageQuery.live).pipe(
  Layer.provide(Wiki.layer),
  Layer.provideMerge(Router.Router.layerBrowser),
)
