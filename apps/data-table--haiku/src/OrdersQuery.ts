import { Effect } from "effect"
import { Query } from "spar"
import { OrdersInput, OrdersResult } from "./Orders.ts"
import { OrdersServer, ServerUnreachable } from "./server/OrdersServer.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Orders", {
  input: OrdersInput,
  success: OrdersResult,
  failure: ServerUnreachable,
  load: (input) => Effect.flatMap(Effect.service(OrdersServer), (server) => server.orders(input)),
  staleAfter: "30 seconds",
}) {}
