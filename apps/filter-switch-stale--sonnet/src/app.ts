import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { ProductsQuery } from "./ProductsQuery.ts"
import { Server } from "./server/Server.ts"

export { Root } from "./Shell.tsx"

export const layer = Layer.mergeAll(ProductsQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(Server.layer),
)
