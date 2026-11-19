import { Effect, Schema } from "effect"
import { Query } from "spar"
import { PlacedOrder, ShopUnreachable } from "./Order.ts"
import { ShopServer } from "./server/Shop.ts"

export class ServerOrders extends Query.Tag<ServerOrders>()("checkout/ServerOrders", {
  input: Schema.Void,
  success: Schema.Array(PlacedOrder),
  failure: ShopUnreachable,
  load: () => Effect.flatMap(Effect.service(ShopServer), (shop) => shop.orders),
  staleAfter: "30 seconds",
}) {}
