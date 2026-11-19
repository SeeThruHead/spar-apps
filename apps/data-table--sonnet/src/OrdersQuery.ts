import { Effect } from "effect"
import { Query } from "spar"
import { OrdersInput, OrdersResult, OrdersUnavailable } from "./api.ts"
import { Server } from "./server/Server.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Orders", {
  input: OrdersInput,
  success: OrdersResult,
  failure: OrdersUnavailable,
  load: (input) => Effect.flatMap(Effect.service(Server), (server) => server.orders(input)),
  staleAfter: "30 seconds",
}) {}
