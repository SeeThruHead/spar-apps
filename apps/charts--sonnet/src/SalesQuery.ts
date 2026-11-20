import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Entry, Filter } from "./sales.ts"
import { Server } from "./server/Server.ts"

export class SalesQuery extends Query.Tag<SalesQuery>()("sales/Sales", {
  input: Filter,
  success: Schema.Array(Entry),
  failure: Schema.Never,
  load: (input) =>
    Effect.flatMap(Effect.service(Server), (server) =>
      server.fetchSales(input.region, input.from, input.to),
    ),
  staleAfter: "365 days",
}) {}
