import { Layer } from "effect"
import { Router } from "spar"
import { BasketStore } from "./BasketStore.ts"
import { ProductQuery, ProductsQuery, SupplierQuery } from "./queries.ts"
import { Shop } from "./server/Shop.ts"

export { Root } from "./Shop.ts"

const stores = Layer.mergeAll(
  ProductsQuery.live,
  ProductQuery.live,
  SupplierQuery.live,
  BasketStore.layer(),
)

export const layerServer = (url: string) =>
  stores.pipe(
    Layer.provideMerge(Layer.mergeAll(Shop.layer, Router.Router.layerMemory(url))),
  )

export const layerClient = stores.pipe(
  Layer.provideMerge(Layer.mergeAll(Shop.layer, Router.Router.layerBrowser)),
)
