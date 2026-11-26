import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Placed } from "./api.ts"
import { Server } from "./server/Server.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("checkout/ServerOrders", {
  input: Schema.Void,
  success: Schema.Array(Placed),
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.orders),
  staleAfter: "0 millis",
}) {}
