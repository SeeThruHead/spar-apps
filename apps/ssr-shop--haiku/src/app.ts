import { Layer } from "effect"
import { Router } from "spar"
import { BasketStore } from "./BasketStore.ts"
import { clientBrowser, serverBrowser } from "./browser.ts"
import { ProductQuery, ProductsQuery, SupplierQuery } from "./queries.ts"
import { Shop } from "./server/Shop.ts"
import { Shell } from "./Shell.ts"

export const Root = Shell

const data = Layer.mergeAll(
  ProductsQuery.live,
  ProductQuery.live,
  SupplierQuery.live,
  BasketStore.layer(),
).pipe(Layer.provide(Shop.layer))

export const layerServer = (url: string) =>
  Layer.mergeAll(data, Router.Router.layerMemory(url), serverBrowser)

export const layerClient = Layer.mergeAll(data, Router.Router.layerBrowser, clientBrowser)
