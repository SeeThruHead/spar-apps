import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Order, Server } from "./server/Server.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("checkout/Orders", {
  input: Schema.Void,
  success: Schema.Array(Order),
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.orders),
}) {}
