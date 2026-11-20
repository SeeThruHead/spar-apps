import { Effect } from "effect"
import { Query } from "spar"
import { OrdersInput, OrdersResult, OrdersUnavailable } from "./api.ts"
import { Orders } from "./server/orders.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Query", {
  input: OrdersInput,
  success: OrdersResult,
  failure: OrdersUnavailable,
  load: (input) => Effect.flatMap(Effect.service(Orders), (orders) => orders.orders(input)),
  staleAfter: "30 seconds",
}) {}
