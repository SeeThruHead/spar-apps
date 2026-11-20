import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { ProductsQuery } from "./ProductsQuery.ts"
import { shopLayer } from "./server/shop.ts"

export { Root } from "./Root.tsx"

export const layer = Layer.mergeAll(ProductsQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(shopLayer),
)
