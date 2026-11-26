import { Effect, Schema } from "effect"
import { Query } from "spar"
import { SalesServer } from "./server/SalesServer.ts"
import { Entry } from "./sales.ts"

export const SalesInput = Schema.Struct({
  region: Schema.String,
  from: Schema.String,
  to: Schema.String,
})

export class SalesQuery extends Query.Tag<SalesQuery>()("sales/Sales", {
  input: SalesInput,
  success: Schema.Array(Entry),
  failure: Schema.String,
  load: (input: typeof SalesInput.Type) =>
    Effect.flatMap(Effect.service(SalesServer), (server) =>
      server.fetchSales(input.region, input.from, input.to),
    ),
  staleAfter: "1 hour",
  dropAfter: "1 hour",
  keepAtMost: 200,
}) {}
