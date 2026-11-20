import { Effect, Schema } from "effect"
import { Query } from "spar"
import { ReceivedOrder } from "./api.ts"
import { Server } from "./server/Server.ts"

export class ServerOrdersQuery extends Query.Tag<ServerOrdersQuery>()("checkout/ServerOrders", {
  input: Schema.Void,
  success: Schema.Array(ReceivedOrder),
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.orders),
  staleAfter: "1 minute",
}) {}
