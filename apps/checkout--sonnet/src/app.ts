import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Checkout } from "./Checkout.ts"
import { CheckoutStore, placeAfterRequest } from "./CheckoutStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Checkout

export const layer = CheckoutStore.layer([placeAfterRequest]).pipe(
  Layer.provideMerge(Server.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
