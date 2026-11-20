import { Effect, Layer } from "effect"
import { View } from "spar"
import { Cart } from "./Cart.ts"
import { CartStore, placed } from "./CartStore.ts"
import { Orders } from "./Orders.ts"
import { OrdersQuery } from "./OrdersQuery.ts"
import { RootView } from "./RootView.tsx"
import { Server } from "./server/Server.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      cart: yield* View.child(Cart, {}),
      orders: yield* View.child(Orders, {}),
    }
  }),
)(RootView)

export const layer = CartStore.layer([
  placed,
  OrdersQuery.invalidatedBy(CartStore.actions.orderPlaced),
]).pipe(Layer.provideMerge(OrdersQuery.live), Layer.provide(Server.layer))
