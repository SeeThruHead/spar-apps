import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Entry, Filter } from "./domain.ts"
import { SalesServer } from "./server/sales.ts"

export class SalesQuery extends Query.Tag<SalesQuery>()("sales/Monthly", {
  input: Filter,
  success: Schema.Array(Entry),
  failure: Schema.Never,
  load: (filter: Filter) =>
    Effect.flatMap(Effect.service(SalesServer), (server) =>
      server.fetchSales(filter.region, filter.from, filter.to),
    ),
  staleAfter: "1 hour",
  dropAfter: "1 hour",
}) {}
