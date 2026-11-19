import { Effect, Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { View } from "spar"
import { Cart } from "./Cart.ts"
import { CartStore, placesOrder } from "./CartStore.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { RootView } from "./RootView.tsx"
import { Server } from "./server/Server.ts"
import { ServerOrders } from "./ServerOrders.ts"
import "./styles.css"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      cart: yield* View.child(Cart, {}),
      orders: yield* View.child(ServerOrders, {}),
    }
  }),
)(RootView)

export const layer = CartStore.layer([
  placesOrder,
  OrdersQuery.invalidatedBy(CartStore.actions.orderPlaced),
]).pipe(
  Layer.provideMerge(OrdersQuery.live),
  Layer.provide(Server.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
