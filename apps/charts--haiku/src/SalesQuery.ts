import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Sale, SalesServer } from "./server/SalesServer.ts"

export const SalesInput = Schema.Struct({
  region: Schema.String,
  from: Schema.String,
  to: Schema.String,
})

export class SalesQuery extends Query.Tag<SalesQuery>()("sales/Sales", {
  input: SalesInput,
  success: Schema.Array(Sale),
  failure: Schema.Never,
  load: (input: typeof SalesInput.Type) =>
    Effect.flatMap(Effect.service(SalesServer), (server) =>
      server.fetchSales(input.region, input.from, input.to),
    ),
  staleAfter: "60 minutes",
  dropAfter: "60 minutes",
}) {}
