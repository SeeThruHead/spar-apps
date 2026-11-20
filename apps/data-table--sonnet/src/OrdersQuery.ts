import { Effect } from "effect"
import { Query } from "spar"
import { OrdersInput, OrdersPage, ServerUnreachable } from "./api.ts"
import { Server } from "./server/Server.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Orders", {
  input: OrdersInput,
  success: OrdersPage,
  failure: ServerUnreachable,
  load: (input) =>
    Effect.flatMap(Effect.service(Server), (server) =>
      Effect.map(server.orders(input), (result) => ({ ...result, page: input.page })),
    ),
  staleAfter: "1 minute",
}) {}
