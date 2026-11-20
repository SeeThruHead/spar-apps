import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { ProductQuery, ReviewsQuery, StockQuery } from "./queries.ts"
import { Shop } from "./server/Shop.ts"

export { Root } from "./Shop.ts"

export const layer = Layer.mergeAll(ProductQuery.live, StockQuery.live, ReviewsQuery.live).pipe(
  Layer.provideMerge(Layer.mergeAll(Shop.layer, Router.Router.layerBrowser)),
)
