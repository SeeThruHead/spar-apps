import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Order, OrderServer } from "./server/OrderServer.ts"

export class OrderQuery extends Query.Tag<OrderQuery>()("order/Order", {
  input: Schema.Void,
  success: Order,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(OrderServer), (server) => server.getOrder),
}) {}
