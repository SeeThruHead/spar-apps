import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Checkout } from "./Checkout.ts"
import { CartStore, placeOrderAfter } from "./CartStore.ts"
import { ServerOrders } from "./ServerOrders.ts"
import { ShopServer } from "./server/Shop.ts"

export const Root = Checkout

export const layer = CartStore.layer([
  placeOrderAfter,
  ServerOrders.invalidatedBy(CartStore.actions.placed),
]).pipe(
  Layer.provideMerge(ServerOrders.live),
  Layer.provide(ShopServer.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
