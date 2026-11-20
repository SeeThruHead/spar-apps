import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { ProductsQuery, Root } from "./Products.ts"
import { Server } from "./server/Server.ts"

export { Root }

export const layer = Layer.mergeAll(ProductsQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provideMerge(Server.layer),
)
