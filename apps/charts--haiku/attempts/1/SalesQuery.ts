import { Effect, Schema } from "effect"
import { Query } from "spar"
import { SalesEntry, SalesRequest } from "./api.ts"
import { SalesServer } from "./server/sales.ts"

export class SalesQuery extends Query.Tag<SalesQuery>()("sales/Sales", {
  input: SalesRequest,
  success: Schema.Array(SalesEntry),
  failure: Schema.String,
  load: (request: SalesRequest) =>
    Effect.flatMap(Effect.service(SalesServer), (server) =>
      server.fetchSales(request.region, request.from, request.to),
    ),
  staleAfter: "1 hour",
}) {}
