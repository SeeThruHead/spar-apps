import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrdersServerLive } from "./server/orders.ts"

export { Root } from "./Root.tsx"

export const layer = Layer.mergeAll(OrdersQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(OrdersServerLive),
  Layer.provide(SecureRandom.layerWebCrypto),
)
