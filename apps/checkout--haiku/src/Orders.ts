import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Order, ServerUnreachable } from "./domain.ts"
import { CheckoutServer } from "./server/Server.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("checkout/Orders", {
  input: Schema.Void,
  success: Schema.Array(Order),
  failure: ServerUnreachable,
  load: () => Effect.flatMap(Effect.service(CheckoutServer), (server) => server.orders),
}) {}
