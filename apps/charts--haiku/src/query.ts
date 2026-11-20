import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Entry, Filter } from "./model.ts"
import { SalesServer } from "./server/SalesServer.ts"

export class SalesUnavailable extends Schema.TaggedError<
  SalesUnavailable,
  { readonly brand: unique symbol }
>()("SalesUnavailable", {}) {
  override get message() {
    return "The sales could not be loaded."
  }
}

export class SalesQuery extends Query.Tag<SalesQuery>()("charts/Sales", {
  input: Filter,
  success: Schema.Array(Entry),
  failure: SalesUnavailable,
  load: (input) =>
    Effect.flatMap(Effect.service(SalesServer), (server) =>
      server.fetchSales(input.region, input.from, input.to),
    ),
  staleAfter: "1 hour",
  dropAfter: "1 hour",
  keepAtMost: 200,
}) {}
