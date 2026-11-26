import { Effect, Schema } from "effect"
import { Query } from "spar"
import { OrderPage, OrdersInput } from "./orders.ts"
import { OrdersServer } from "./server/orders.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Orders", {
  input: OrdersInput,
  success: OrderPage,
  failure: Schema.String,
  load: (input: OrdersInput) =>
    Effect.flatMap(Effect.service(OrdersServer), (server) => server.orders(input)),
}) {}
