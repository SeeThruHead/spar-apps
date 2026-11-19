import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { OrdersQuery } from "./OrdersQuery.ts"
import { OrdersServer } from "./server/OrdersServer.ts"
import { Shell } from "./Shell.ts"

export const Root = Shell

export const layer = Layer.mergeAll(OrdersQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(OrdersServer.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
