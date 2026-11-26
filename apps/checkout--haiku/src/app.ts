import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import "./styles.css"
import { CartStore } from "./CartStore.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrderServer } from "./server/OrderServer.ts"

export { Root } from "./Root.tsx"

export const layer = Layer.mergeAll(CartStore.layer, OrdersQuery.live).pipe(
  Layer.provide(OrderServer.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
