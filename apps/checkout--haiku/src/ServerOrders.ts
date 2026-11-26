import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Order } from "./domain.ts"
import { OrderServer } from "./server/OrderServer.ts"

export class ServerOrdersQuery extends Query.Tag<ServerOrdersQuery>()("checkout/ServerOrders", {
  input: Schema.Void,
  success: Schema.Array(Order),
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(OrderServer), (server) => server.orders),
}) {}
