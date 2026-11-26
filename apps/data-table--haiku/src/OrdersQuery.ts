import { Effect, Schema } from "effect"
import { Query } from "spar"
import { OrdersAnswer, OrdersInput } from "./orders.ts"
import { OrdersServer } from "./server/OrdersServer.ts"

export class OrdersUnreachable extends Schema.TaggedError<
  OrdersUnreachable,
  { readonly brand: unique symbol }
>()("OrdersUnreachable", {}) {}

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Orders", {
  input: OrdersInput,
  success: OrdersAnswer,
  failure: OrdersUnreachable,
  load: (input: typeof OrdersInput.Type) =>
    Effect.flatMap(Effect.service(OrdersServer), (server) => server.orders(input)),
}) {}
