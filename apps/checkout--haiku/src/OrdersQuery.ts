import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Order } from "./Order.ts"
import { OrderServer } from "./server/OrderServer.ts"

export class OrdersUnavailable extends Schema.TaggedError<
  OrdersUnavailable,
  { readonly brand: unique symbol }
>()("OrdersUnavailable", {}) {}

export class OrdersQuery extends Query.Tag<OrdersQuery>()("checkout/Orders", {
  input: Schema.Void,
  success: Schema.Array(Order),
  failure: OrdersUnavailable,
  load: () => Effect.flatMap(Effect.service(OrderServer), (server) => server.orders),
  staleAfter: "0 millis",
}) {}
