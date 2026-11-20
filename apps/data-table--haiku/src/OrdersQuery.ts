import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Answer, OrdersInput } from "./domain.ts"
import { OrdersServer } from "./server/OrdersServer.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Orders", {
  input: OrdersInput,
  success: Answer,
  failure: Schema.String,
  load: (query) => Effect.flatMap(Effect.service(OrdersServer), (server) => server.orders(query)),
}) {}
