import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Entry, Filter } from "./model.ts"
import { Sales } from "./server/Sales.ts"

export class SalesQuery extends Query.Tag<SalesQuery>()("sales/Figures", {
  input: Filter,
  success: Schema.Array(Entry),
  failure: Schema.String,
  load: (filter) =>
    Effect.flatMap(Effect.service(Sales), (sales) =>
      sales.fetchSales(filter.region, filter.from, filter.to),
    ),
  staleAfter: "1000 days",
  dropAfter: "1000 days",
  keepAtMost: 1000,
}) {}
