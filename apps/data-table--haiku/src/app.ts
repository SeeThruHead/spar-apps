import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { OrdersQuery } from "./OrdersQuery.ts"
import { Root as OrdersRoot } from "./Root.tsx"
import { OrdersServer } from "./server/OrdersServer.ts"

export const Root = OrdersRoot

export const layer = Layer.mergeAll(
  OrdersQuery.live.pipe(Layer.provide(OrdersServer.layer)),
  Router.Router.layerBrowser,
).pipe(Layer.provide(SecureRandom.layerWebCrypto))
